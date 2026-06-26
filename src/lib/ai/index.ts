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

