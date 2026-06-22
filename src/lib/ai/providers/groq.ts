export async function generateGroqChat(
  messages: { role: string; content: string }[],
  model: string = "mixtral-8x7b-32768",
  options?: {
    temperature?: number;
    maxTokens?: number;
    stream?: boolean;
  }
) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error("Groq API key not configured");
    const Groq = (await import("groq-sdk")).default;
    const groq = new Groq({ apiKey });

    const response = await groq.chat.completions.create({
      model,
      messages: messages as any[],
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 4096,
      stream: options?.stream ?? false,
    });

    return response;
  } catch (error: any) {
    console.error("Groq API error:", error);
    throw new Error(`Groq API error: ${error.message}`);
  }
}
