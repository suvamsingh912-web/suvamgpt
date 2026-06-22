export async function generateMistralChat(
  messages: { role: string; content: string }[],
  model: string = "mistral-large-latest",
  options?: {
    temperature?: number;
    maxTokens?: number;
    stream?: boolean;
  }
) {
  try {
    const apiKey = process.env.MISTRAL_API_KEY;
    if (!apiKey) throw new Error("Mistral API key not configured");
    const { Mistral } = await import("@mistralai/mistralai");
    const mistral = new Mistral({ apiKey });

    const response = await mistral.chat.complete({
      model,
      messages: messages as any[],
      temperature: options?.temperature ?? 0.7,
      maxTokens: options?.maxTokens ?? 4096,
    });

    return response;
  } catch (error: any) {
    console.error("Mistral API error:", error);
    throw new Error(`Mistral API error: ${error.message}`);
  }
}

export async function generateMistralStream(
  messages: { role: string; content: string }[],
  model: string = "mistral-large-latest",
  options?: {
    temperature?: number;
    maxTokens?: number;
  }
) {
  try {
    const apiKey = process.env.MISTRAL_API_KEY;
    if (!apiKey) throw new Error("Mistral API key not configured");
    const { Mistral } = await import("@mistralai/mistralai");
    const mistral = new Mistral({ apiKey });

    const response = await mistral.chat.stream({
      model,
      messages: messages as any[],
      temperature: options?.temperature ?? 0.7,
      maxTokens: options?.maxTokens ?? 4096,
    });

    return response;
  } catch (error: any) {
    console.error("Mistral streaming error:", error);
    throw new Error(`Mistral streaming error: ${error.message}`);
  }
}
