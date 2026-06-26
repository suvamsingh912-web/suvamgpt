"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { AVAILABLE_MODELS } from "@/types";
import {
  Send,
  Paperclip,
  StopCircle,
  Sparkles,
  ChevronDown,
  Globe,
  History,
} from "lucide-react";

interface ChatInputProps {
  onSend: (message: string, files?: File[], webSearch?: boolean) => void;
  onStop: () => void;
  isStreaming: boolean;
  selectedModel: string;
  onModelChange: (modelId: string) => void;
  onHistoryClick?: () => void;
}

export function ChatInput({
  onSend,
  onStop,
  isStreaming,
  selectedModel,
  onModelChange,
  onHistoryClick,
}: ChatInputProps) {
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [webSearch, setWebSearch] = useState(false);
  const [showModels, setShowModels] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentModel = AVAILABLE_MODELS.find((m) => m.id === selectedModel);

  const handleSubmit = useCallback(() => {
    if (!input.trim() && files.length === 0) return;
    if (isStreaming) return;
    onSend(input.trim(), files, webSearch);
    setInput("");
    setFiles([]);
  }, [input, files, isStreaming, onSend, webSearch]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...selectedFiles]);
  };

  const handleModelSelect = (modelId: string) => {
    onModelChange(modelId);
    setShowModels(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  return (
    <div className="border-t border-white/10 bg-gradient-to-t from-gray-950 via-gray-950 to-transparent pt-4 pb-6 px-4">
      {/* Toolbar */}
      <div className="relative mb-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {/* Model Selector */}
          <button
            onClick={() => setShowModels(!showModels)}
            className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-400 hover:text-white hover:border-purple-500/30 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>{currentModel?.name || "Select Model"}</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {/* Web Search Toggle */}
          <button
            onClick={() => setWebSearch(!webSearch)}
            className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border text-sm transition-all ${
              webSearch
                ? "bg-blue-600/20 border-blue-500/30 text-blue-400"
                : "bg-white/5 border-white/10 text-gray-400 hover:text-white hover:border-white/20"
            }`}
            title="Search the web for answers"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
        </div>

        {/* History Button */}
        <button
          onClick={onHistoryClick}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-400 hover:text-white hover:border-white/20 transition-all"
          title="Conversation history"
        >
          <History className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">History</span>
        </button>
      </div>

      {/* Model Selector Dropdown */}
      {showModels && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowModels(false)}
          />
          <div className="absolute bottom-full left-0 mb-2 z-20 w-64 rounded-xl border border-white/10 bg-gray-900 shadow-2xl backdrop-blur-xl overflow-hidden">
            <div className="p-2 max-h-80 overflow-y-auto">
              {AVAILABLE_MODELS.map((model) => (
                <button
                  key={model.id}
                  onClick={() => handleModelSelect(model.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all ${
                    model.id === selectedModel
                      ? "bg-purple-600/20 text-purple-300 border border-purple-500/20"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <div className="font-medium">{model.name}</div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {model.provider} &middot; {model.maxTokens.toLocaleString()} tokens
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Files Preview */}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {files.map((file, index) => (
            <div
              key={index}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm"
            >
              <Paperclip className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-gray-300 truncate max-w-[150px]">
                {file.name}
              </span>
              <button
                onClick={() => setFiles((prev) => prev.filter((_, i) => i !== index))}
                className="text-gray-500 hover:text-red-400 transition-colors"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="relative flex items-end space-x-2 bg-white/5 border border-white/10 rounded-xl px-4 py-2 focus-within:border-purple-500/50 transition-all">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="text-gray-500 hover:text-purple-400 transition-colors mb-1"
          title="Attach file"
        >
          <Paperclip className="w-5 h-5" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileSelect}
          className="hidden"
          accept=".txt,.pdf,.docx,.csv,.xlsx,.png,.jpg,.jpeg,.gif,.webp"
        />

        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={webSearch ? "Ask with web search..." : "Type a message..."}
          rows={1}
          id="chat-input"
          name="chat-input"
          className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none resize-none max-h-40 py-1.5 text-sm"
        />

        {isStreaming ? (
          <Button
            onClick={onStop}
            variant="destructive"
            size="sm"
            className="mb-0.5"
          >
            <StopCircle className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            size="sm"
            disabled={!input.trim() && files.length === 0}
            className="mb-0.5"
          >
            <Send className="w-4 h-4" />
          </Button>
        )}
      </div>

      <p className="text-xs text-gray-600 text-center mt-2">
        SuvamGPT may produce inaccurate information. Verify important facts.
      </p>
    </div>
  );
}
