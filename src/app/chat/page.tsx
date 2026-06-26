"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/layout/sidebar";
import { ChatMessage } from "@/components/chat/chat-message";
import { ChatInput } from "@/components/chat/chat-input";
import { ConversationSidebar } from "@/components/chat/conversation-sidebar";
import { useChatStore } from "@/store/chat-store";
import { MessageSquare, Bot, Menu } from "lucide-react";
import { useUIStore } from "@/store/ui-store";
import { AVAILABLE_MODELS } from "@/types";

interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  reactions?: string[];
}

export default function ChatPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { selectedModel, selectedProvider, setSelectedModel } = useChatStore();
  const { setMobileSidebarOpen } = useUIStore();

  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Refs to avoid stale closures
  const messagesRef = useRef<Message[]>([]);
  const streamingContentRef = useRef("");
  const conversationIdRef = useRef<string | null>(null);

  // Keep refs in sync
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    streamingContentRef.current = streamingContent;
  }, [streamingContent]);

  useEffect(() => {
    conversationIdRef.current = conversationId;
  }, [conversationId]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    }
  }, [status, router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent]);

  const handleSend = useCallback(
    async (content: string, files?: File[], webSearch?: boolean) => {
      if (!content.trim() && (!files || files.length === 0)) return;

      // Upload files if any
      let uploadedFileUrls: string[] = [];
      if (files && files.length > 0) {
        for (const file of files) {
          try {
            const formData = new FormData();
            formData.append("file", file);
            const res = await fetch("/api/files/upload", {
              method: "POST",
              body: formData,
            });
            if (res.ok) {
              const data = await res.json();
              uploadedFileUrls.push(data.url);
            }
          } catch (err) {
            console.error("File upload failed:", err);
          }
        }
      }

      // Build message content with file context
      let messageContent = content;
      if (uploadedFileUrls.length > 0) {
        const fileContext = uploadedFileUrls
          .map((url, i) => `[File ${i + 1}]: ${url}`)
          .join("\n");
        messageContent = content
          ? `${content}\n\nAttached files:\n${fileContext}`
          : `Analyze these files:\n${fileContext}`;
      }

      const userMessage: Message = {
        id: `user-${Date.now()}`,
        role: "user",
        content: messageContent,
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsStreaming(true);
      setStreamingContent("");
      streamingContentRef.current = "";

      abortControllerRef.current = new AbortController();

      try {
        const currentMessages = messagesRef.current;
        const conversationHistory = currentMessages.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        conversationHistory.push({ role: "user", content: messageContent });

        // Optionally perform web search
        if (webSearch) {
          try {
            const searchRes = await fetch("/api/search", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ query: content }),
            });
            if (searchRes.ok) {
              const searchData = await searchRes.json();
              if (searchData.results?.length > 0) {
                const searchContext =
                  "Web search results:\n" +
                  searchData.results
                    .slice(0, 5)
                    .map(
                      (r: { title: string; url: string; snippet: string }, i: number) =>
                        `${i + 1}. ${r.title}\n   ${r.url}\n   ${r.snippet}`
                    )
                    .join("\n\n");
                conversationHistory.push({
                  role: "system",
                  content: `Here are web search results for the user's query. Use these to inform your response:\n\n${searchContext}`,
                });
              }
            }
          } catch (err) {
            console.error("Web search failed:", err);
          }
        }

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: conversationHistory,
            model: selectedModel,
            provider: selectedProvider,
            conversationId: conversationIdRef.current,
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `Request failed (${response.status})`);
        }

        // Save conversation ID for continuity
        const convId = response.headers.get("X-Conversation-Id");
        if (convId) {
          setConversationId(convId);
          conversationIdRef.current = convId;
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let fullContent = "";

        while (reader) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);
              if (data === "[DONE]") continue;
              try {
                const parsed = JSON.parse(data);
                if (parsed.error) {
                  // Server sent an error during streaming — stop the stream and show it
                  throw new Error(parsed.error);
                }
                const text = parsed.content || "";
                fullContent += text;
                setStreamingContent(fullContent);
                streamingContentRef.current = fullContent;
              } catch (err) {
                // Only swallow JSON parse errors (malformed SSE data)
                if (err instanceof SyntaxError) {
                  continue;
                }
                // Re-throw real errors (streaming/providers errors)
                throw err;
              }
            }
          }
        }

        const assistantMessage: Message = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: fullContent,
        };

        setMessages((prev) => [...prev, assistantMessage]);
        setStreamingContent("");
        streamingContentRef.current = "";
      } catch (error: unknown) {
        if (error instanceof DOMException && error.name === "AbortError") {
          const currentStreaming = streamingContentRef.current;
          if (currentStreaming) {
            setMessages((prev) => [
              ...prev,
              {
                id: `assistant-${Date.now()}`,
                role: "assistant",
                content: currentStreaming,
              },
            ]);
          }
        } else {
          const errorMsg = error instanceof Error ? error.message : "An unexpected error occurred";
          console.error("Chat error:", error);
          // Show the error as an assistant message so the user knows what happened
          setMessages((prev) => [
            ...prev,
            {
              id: `error-${Date.now()}`,
              role: "assistant",
              content: `❌ **Error:** ${errorMsg}\n\nPlease check your API key configuration or try again later.`,
            },
          ]);
        }
      } finally {
        setIsStreaming(false);
      }
    },
    [selectedModel, selectedProvider]
  );

  const handleStop = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const handleRegenerate = useCallback(
    (messageId: string) => {
      const currentMessages = messagesRef.current;
      const lastUserMessageIndex = [...currentMessages]
        .reverse()
        .findIndex((m) => m.role === "user");

      if (lastUserMessageIndex !== -1) {
        const lastUserMessage =
          currentMessages[currentMessages.length - 1 - lastUserMessageIndex];
        setMessages((prev) => prev.filter((m) => m.id !== messageId));
        handleSend(lastUserMessage.content);
      }
    },
    [handleSend]
  );

  const handleEdit = useCallback(
    (messageId: string) => {
      const currentMessages = messagesRef.current;
      const index = currentMessages.findIndex((m) => m.id === messageId);
      if (index !== -1) {
        setMessages((prev) => prev.slice(0, index));
      }
    },
    []
  );

  const handleDelete = useCallback(
    (messageId: string) => {
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
    },
    []
  );

  const handleModelChange = useCallback((modelId: string) => {
    const model = AVAILABLE_MODELS.find((m) => m.id === modelId);
    if (model) {
      setSelectedModel(modelId, model.provider);
    }
  }, [setSelectedModel]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <ConversationSidebar
        open={showHistory}
        onClose={() => setShowHistory(false)}
      />
      <main className="flex-1 lg:pl-64 flex flex-col h-screen">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center space-x-3 p-4 border-b border-white/10">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="text-gray-400 hover:text-white"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-white">SuvamGPT</span>
          </div>
          <button
            onClick={() => setShowHistory(true)}
            className="ml-auto text-gray-400 hover:text-white"
          >
            <MessageSquare className="w-5 h-5" />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-4 py-6">
            {messages.length === 0 && !isStreaming ? (
              <div className="flex flex-col items-center justify-center h-full min-h-[60vh]">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600/20 to-blue-600/20 border border-purple-500/20 flex items-center justify-center mb-6">
                  <Bot className="w-8 h-8 text-purple-400" />
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">
                  How can I help you today?
                </h1>
                <p className="text-gray-500 text-center max-w-md">
                  Ask me anything — I can help with writing, analysis, coding,
                  research, and more.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <AnimatePresence>
                  {messages.map((message) => (
                    <ChatMessage
                      key={message.id}
                      id={message.id}
                      role={message.role}
                      content={message.content}
                      reactions={message.reactions}
                      onRegenerate={handleRegenerate}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))}
                </AnimatePresence>

                {isStreaming && streamingContent && (
                  <ChatMessage
                    id="streaming"
                    role="assistant"
                    content={streamingContent}
                  />
                )}

                {isStreaming && !streamingContent && (
                  <div className="flex space-x-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex space-x-1.5 items-center">
                      <div
                        className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"
                        style={{ animationDelay: "0ms" }}
                      />
                      <div
                        className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"
                        style={{ animationDelay: "150ms" }}
                      />
                      <div
                        className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"
                        style={{ animationDelay: "300ms" }}
                      />
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <ChatInput
          onSend={handleSend}
          onStop={handleStop}
          isStreaming={isStreaming}
          selectedModel={selectedModel}
          onModelChange={handleModelChange}
          onHistoryClick={() => setShowHistory(true)}
        />
      </main>
    </div>
  );
}
