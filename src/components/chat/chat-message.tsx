"use client";

import { motion } from "framer-motion";
import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Check, ThumbsUp, ThumbsDown, RefreshCw, Edit3, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ChatMessageProps {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  reactions?: string[];
  onRegenerate?: (messageId: string) => void;
  onEdit?: (messageId: string) => void;
  onDelete?: (messageId: string) => void;
  onReact?: (reaction: string) => void;
}

function ChatMessageInner({
  id,
  role,
  content,
  reactions = [],
  onRegenerate,
  onEdit,
  onDelete,
  onReact,
}: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isAssistant = role === "assistant";
  const isUser = role === "user";

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex space-x-4 ${isUser ? "flex-row-reverse space-x-reverse" : ""}`}
    >
      <Avatar className={`w-8 h-8 ${isUser ? "" : "bg-gradient-to-br from-purple-600 to-blue-600"}`}>
        {isUser ? (
          <>
            <AvatarImage src="" alt="User" />
            <AvatarFallback className="bg-gray-700">U</AvatarFallback>
          </>
        ) : (
          <AvatarFallback className="bg-gradient-to-br from-purple-600 to-blue-600 text-white font-semibold text-xs">
            AI
          </AvatarFallback>
        )}
      </Avatar>

      <div className={`flex-1 max-w-[80%] ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`rounded-2xl px-4 py-3 ${
            isUser
              ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white"
              : "bg-white/5 border border-white/10 text-gray-200"
          }`}
        >
          {isAssistant ? (
            <div className="markdown-content prose prose-invert max-w-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || "");
                    const codeStr = String(children).replace(/\n$/, "");
                    
                    if (match) {
                      return (
                        <div className="relative group">
                          <div className="flex items-center justify-between px-4 py-1.5 bg-gray-800 rounded-t-lg border-b border-white/10">
                            <span className="text-xs text-gray-400">{match[1]}</span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(codeStr);
                              }}
                              className="text-gray-400 hover:text-white transition-colors"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <SyntaxHighlighter
                            style={oneDark}
                            language={match[1]}
                            PreTag="div"
                            customStyle={{
                              margin: 0,
                              borderTopLeftRadius: 0,
                              borderTopRightRadius: 0,
                              background: "#1a1a2e",
                            }}
                            {...props}
                          >
                            {codeStr}
                          </SyntaxHighlighter>
                        </div>
                      );
                    }

                    return (
                      <code className="bg-purple-500/10 text-purple-300 px-1.5 py-0.5 rounded text-sm" {...props}>
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
          )}
        </div>

        {/* Message Actions */}
        <div className={`flex items-center space-x-1 mt-1 ${isUser ? "justify-end" : "justify-start"}`}>
          {!isUser && (
            <>
              <button
                onClick={handleCopy}
                className="p-1 text-gray-500 hover:text-white transition-colors"
                title="Copy message"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => onRegenerate?.(id)}
                className="p-1 text-gray-500 hover:text-white transition-colors"
                title="Regenerate"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onReact?.("like")}
                className={`p-1 transition-colors ${reactions.includes("like") ? "text-purple-400" : "text-gray-500 hover:text-white"}`}
                title="Like"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onReact?.("dislike")}
                className={`p-1 transition-colors ${reactions.includes("dislike") ? "text-red-400" : "text-gray-500 hover:text-white"}`}
                title="Dislike"
              >
                <ThumbsDown className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          {isUser && (
            <>
              <button
                onClick={() => onEdit?.(id)}
                className="p-1 text-gray-500 hover:text-white transition-colors"
                title="Edit message"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onDelete?.(id)}
                className="p-1 text-gray-500 hover:text-red-400 transition-colors"
                title="Delete message"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export const ChatMessage = React.memo(ChatMessageInner, (prev, next) => {
  // Only re-render if content, role, or reactions actually changed
  return (
    prev.id === next.id &&
    prev.content === next.content &&
    prev.role === next.role &&
    prev.reactions === next.reactions
  );
});