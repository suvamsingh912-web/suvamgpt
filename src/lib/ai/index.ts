import type { ModelProvider } from "@/types";
import { generateChatCompletion } from "./providers/openai";
import { generateGeminiChat, generateGeminiStream } from "./providers/gemini";
import { generateClaudeChat } from "./providers/claude";
import { generateDeepSeekChat } from "./providers/deepseek";
import { generateGroqChat } from "./providers/groq";
import { generateMistralChat, generateMistralStream } from "./providers/mistral";

export interface ChatRequest {
  messages: { role: string; content: string }[];
  model: string;
  provider: ModelProvider;
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

export async function generateChatResponse(request: ChatRequest) {
  const { messages, model, provider, temperature, maxTokens, stream } = request;

  switch (provider) {
    case "OPENAI":
      return generateChatCompletion(messages, model, {
        temperature,
        maxTokens,
        stream,
      });
    case "GEMINI":
      if (stream) {
        return generateGeminiStream(messages, model, {
          temperature,
          maxTokens,
        });
      }
      return generateGeminiChat(messages, model, { temperature, maxTokens });
    case "CLAUDE":
      return generateClaudeChat(messages, model, {
        temperature,
        maxTokens,
        stream,
      });
    case "DEEPSEEK":
      return generateDeepSeekChat(messages, model, {
        temperature,
        maxTokens,
        stream,
      });
    case "GROQ":
      return generateGroqChat(messages, model, {
        temperature,
        maxTokens,
        stream,
      });
    case "MISTRAL":
      if (stream) {
        return generateMistralStream(messages, model, {
          temperature,
          maxTokens,
        });
      }
      return generateMistralChat(messages, model, { temperature, maxTokens });
    default:
      throw new Error(`Unsupported provider: ${provider}`);
  }
}

export async function* streamChatResponse(request: ChatRequest) {
  const response = await generateChatResponse({ ...request, stream: true });

  if (!response) return;

  // Handle different streaming formats
  if (request.provider === "GEMINI") {
    const stream = response as any;
    for await (const chunk of stream) {
      const text = chunk.text();
      if (text) yield text;
    }
  } else if (request.provider === "MISTRAL") {
    const stream = response as any;
    for await (const chunk of stream) {
      const delta = chunk.data?.choices?.[0]?.delta?.content;
      if (delta) yield delta;
    }
  } else if (request.provider === "CLAUDE") {
    const stream = response as any;
    for await (const chunk of stream) {
      if (chunk.type === "content_block_delta") {
        yield chunk.delta.text;
      }
    }
  } else {
    // OpenAI-compatible streaming (OpenAI, DeepSeek, Groq)
    const stream = response as any;
    for await (const chunk of stream) {
      const delta = chunk.choices?.[0]?.delta?.content;
      if (delta) yield delta;
    }
  }
}
