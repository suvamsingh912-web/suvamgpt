export interface User {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  role: "USER" | "ADMIN";
  plan: "FREE" | "PRO" | "ENTERPRISE";
  credits: number;
  createdAt: Date;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: "user" | "assistant" | "system";
  content: string;
  metadata?: Record<string, any>;
  reactions?: string[];
  createdAt: Date;
}

export interface Conversation {
  id: string;
  title: string;
  userId: string;
  folderId: string | null;
  pinned: boolean;
  shared: boolean;
  shareHash: string | null;
  model: string;
  provider: ModelProvider;
  createdAt: Date;
  updatedAt: Date;
  messages?: ChatMessage[];
}

export interface Folder {
  id: string;
  name: string;
  userId: string;
  conversations?: Conversation[];
}

export interface Agent {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  systemPrompt: string;
  model: string;
  provider: ModelProvider;
  temperature: number;
  tools: string[];
  isPublic: boolean;
  createdAt: Date;
}

export interface Memory {
  id: string;
  userId: string;
  key: string;
  value: string;
  type: "preference" | "fact" | "context";
  createdAt: Date;
}

export interface FileUpload {
  id: string;
  userId: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedAt: Date;
}

export type ModelProvider =
  | "OPENAI"
  | "GEMINI"
  | "CLAUDE"
  | "DEEPSEEK"
  | "GROQ"
  | "MISTRAL";

export interface AIModel {
  id: string;
  name: string;
  provider: ModelProvider;
  model: string;
  capabilities: string[];
  maxTokens: number;
  cost: {
    input: number;
    output: number;
  };
}

export const AVAILABLE_MODELS: AIModel[] = [
  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "OPENAI",
    model: "gpt-4o",
    capabilities: ["chat", "vision", "code", "analysis"],
    maxTokens: 128000,
    cost: { input: 0.01, output: 0.03 },
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o Mini",
    provider: "OPENAI",
    model: "gpt-4o-mini",
    capabilities: ["chat", "vision", "code"],
    maxTokens: 128000,
    cost: { input: 0.0015, output: 0.006 },
  },
  {
    id: "gemini-2.0-flash",
    name: "Gemini 2.0 Flash",
    provider: "GEMINI",
    model: "gemini-2.0-flash",
    capabilities: ["chat", "vision", "code", "search"],
    maxTokens: 1000000,
    cost: { input: 0.0001, output: 0.0004 },
  },
  {
    id: "gemini-2.0-pro",
    name: "Gemini 2.0 Pro",
    provider: "GEMINI",
    model: "gemini-2.0-pro",
    capabilities: ["chat", "vision", "code", "analysis"],
    maxTokens: 2000000,
    cost: { input: 0.005, output: 0.015 },
  },
  {
    id: "claude-sonnet-4",
    name: "Claude Sonnet 4",
    provider: "CLAUDE",
    model: "claude-sonnet-4-20250514",
    capabilities: ["chat", "vision", "code", "analysis"],
    maxTokens: 200000,
    cost: { input: 0.015, output: 0.075 },
  },
  {
    id: "deepseek-chat",
    name: "DeepSeek V3",
    provider: "DEEPSEEK",
    model: "deepseek-chat",
    capabilities: ["chat", "code", "analysis"],
    maxTokens: 64000,
    cost: { input: 0.0005, output: 0.002 },
  },
  {
    id: "deepseek-reasoner",
    name: "DeepSeek R1",
    provider: "DEEPSEEK",
    model: "deepseek-reasoner",
    capabilities: ["chat", "code", "reasoning"],
    maxTokens: 64000,
    cost: { input: 0.001, output: 0.004 },
  },
  {
    id: "groq-mixtral",
    name: "Mixtral 8x7B (Groq)",
    provider: "GROQ",
    model: "mixtral-8x7b-32768",
    capabilities: ["chat", "code"],
    maxTokens: 32768,
    cost: { input: 0.000, output: 0.000 },
  },
  {
    id: "groq-llama",
    name: "Llama 3.3 70B (Groq)",
    provider: "GROQ",
    model: "llama-3.3-70b-versatile",
    capabilities: ["chat", "code"],
    maxTokens: 32768,
    cost: { input: 0.000, output: 0.000 },
  },
  {
    id: "mistral-large",
    name: "Mistral Large",
    provider: "MISTRAL",
    model: "mistral-large-latest",
    capabilities: ["chat", "code", "analysis"],
    maxTokens: 128000,
    cost: { input: 0.004, output: 0.012 },
  },
];
