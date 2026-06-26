import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateChatResponse } from "@/lib/ai";
import { rateLimit } from "@/lib/rate-limiter";
import { prisma } from "@/lib/db";
import { getCachedUserByEmail } from "@/lib/db-cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await getCachedUserByEmail(session.user.email);

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Rate limit by user
    const rl = await rateLimit(`chat:${user.id}`, {
      interval: 60,
      maxRequests: 30,
    });

    if (!rl.success) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait.", retryAfter: rl.reset },
        { status: 429 }
      );
    }

    const { messages, model, provider, conversationId } = await req.json();

    if (!messages || !model || !provider) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Use existing conversation or create new one
    let conversation;
    if (conversationId) {
      conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
      });
    }

    if (!conversation) {
      const lastMessage = messages[messages.length - 1];
      const conversationTitle = lastMessage?.content?.substring(0, 100) || "New Chat";

      conversation = await prisma.conversation.create({
        data: {
          title: conversationTitle,
          userId: user.id,
          model,
          provider,
        },
      });
    }

    // Save user message
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.content) {
      await prisma.message.create({
        data: {
          conversationId: conversation.id,
          role: lastMessage.role || "user",
          content: lastMessage.content,
        },
      });
    }

    // Generate response
    const aiResponse = await generateChatResponse({
      messages,
      model,
      provider,
      stream: true,
    });

    if (!aiResponse) {
      throw new Error("No response from AI provider");
    }

    // Create streaming response
    const encoder = new TextEncoder();
    let fullContent = "";

    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Dedicated streaming handler by provider type
          const streamIterator = (async function* () {
            switch (provider) {
              case "GEMINI": {
                const genAIStream = aiResponse as any;
                for await (const chunk of genAIStream) {
                  try {
                    const text = typeof chunk.text === "function" ? chunk.text() : chunk.text;
                    if (text) yield text;
                  } catch {
                    // Some Gemini stream chunks may throw (e.g. safety blocks) — skip
                    continue;
                  }
                }
                break;
              }
              case "MISTRAL": {
                const mistralStream = aiResponse as any;
                for await (const chunk of mistralStream) {
                  const delta = chunk.data?.choices?.[0]?.delta?.content;
                  if (delta) yield delta;
                }
                break;
              }
              case "CLAUDE": {
                const claudeStream = aiResponse as any;
                for await (const chunk of claudeStream) {
                  if (chunk.type === "content_block_delta" && chunk.delta?.text) {
                    yield chunk.delta.text;
                  }
                }
                break;
              }
              default: {
                // OpenAI-compatible (OpenAI, DeepSeek, Groq)
                const openAIStream = aiResponse as any;
                for await (const chunk of openAIStream) {
                  const delta = chunk.choices?.[0]?.delta?.content;
                  if (delta) yield delta;
                }
                break;
              }
            }
          })();

          for await (const text of streamIterator) {
            fullContent += text;
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ content: text })}\n\n`)
            );
          }

          // Save assistant message
          if (fullContent) {
            await prisma.message.create({
              data: {
                conversationId: conversation!.id,
                role: "assistant",
                content: fullContent,
              },
            });
          }

          // Log usage
          await prisma.usageLog.create({
            data: {
              userId: user.id,
              action: "chat",
              model,
              tokens: Math.ceil(fullContent.length / 4),
              metadata: { provider, conversationId: conversation!.id },
            },
          });

          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (streamError) {
          console.error("Streaming error:", streamError);
          const errorMsg = streamError instanceof Error ? streamError.message : "Streaming error";
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: errorMsg })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    // Return conversation ID so the client can continue the conversation
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Conversation-Id": conversation.id,
      },
    });    } catch (error) {
    console.error("Chat API error:", error);
    const errorMsg = error instanceof Error ? error.message : "Internal server error";
    // Return a 503 so the client can show the specific error (e.g. missing API key)
    return NextResponse.json(
      { error: errorMsg },
      { status: 503 }
    );
  }
}
