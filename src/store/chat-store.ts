"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Conversation, ChatMessage, ModelProvider } from "@/types";

interface ChatState {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: ChatMessage[];
  isLoading: boolean;
  isStreaming: boolean;
  selectedModel: string;
  selectedProvider: ModelProvider;

  setConversations: (conversations: Conversation[]) => void;
  setCurrentConversation: (conversation: Conversation | null) => void;
  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;
  updateMessage: (id: string, updates: Partial<ChatMessage>) => void;
  setLoading: (loading: boolean) => void;
  setStreaming: (streaming: boolean) => void;
  setSelectedModel: (model: string, provider: ModelProvider) => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      conversations: [],
      currentConversation: null,
      messages: [],
      isLoading: false,
      isStreaming: false,
      selectedModel: "gpt-4o",
      selectedProvider: "OPENAI" as ModelProvider,

      setConversations: (conversations) => set({ conversations }),
      setCurrentConversation: (conversation) =>
        set({ currentConversation: conversation }),
      setMessages: (messages) => set({ messages }),
      addMessage: (message) =>
        set((state) => ({ messages: [...state.messages, message] })),
      updateMessage: (id, updates) =>
        set((state) => ({
          messages: state.messages.map((m) =>
            m.id === id ? { ...m, ...updates } : m
          ),
        })),
      setLoading: (isLoading) => set({ isLoading }),
      setStreaming: (isStreaming) => set({ isStreaming }),
      setSelectedModel: (model, provider) =>
        set({ selectedModel: model, selectedProvider: provider }),
    }),
    {
      name: "chat-store",
      partialize: (state) => ({
        selectedModel: state.selectedModel,
        selectedProvider: state.selectedProvider,
      }),
    }
  )
);
