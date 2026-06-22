export async function generateDeepSeekChat(
  messages: { role: string; content: string }[],
  model: string = "deepseek-chat",
  options?: {
    temperature?: number;
    maxTokens?: number;
    stream?: boolean;
  }
) {
  try {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) throw new Error("DeepSeek API key not configured");
    const OpenAI = (await import("openai")).default;
    const deepseek = new OpenAI({
      apiKey,
      baseURL: "https://api.deepseek.com",
    });

    const response = await deepseek.chat.completions.create({
      model,
      messages: messages as any[],
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 4096,
      stream: options?.stream ?? false,
    });

    return response;
  } catch (error: any) {
    console.error("DeepSeek API error:", error);
    throw new Error(`DeepSeek API error: ${error.message}`);
  }
}
