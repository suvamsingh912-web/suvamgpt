export async function generateClaudeChat(
  messages: { role: string; content: string }[],
  model: string = "claude-sonnet-4-20250514",
  options?: {
    temperature?: number;
    maxTokens?: number;
    stream?: boolean;
  }
) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error("Anthropic API key not configured");
    const Anthropic = (await import("@anthropic-ai/sdk")).default;
    const anthropic = new Anthropic({ apiKey });

    const systemMsg = messages.find((m) => m.role === "system");
    const userMessages = messages.filter(
      (m) => m.role !== "system"
    ) as { role: "user" | "assistant"; content: string }[];

    const response = await anthropic.messages.create({
      model,
      max_tokens: options?.maxTokens ?? 4096,
      temperature: options?.temperature ?? 0.7,
      system: systemMsg?.content,
      messages: userMessages as any,
      stream: options?.stream ?? false,
    });

    return response;
  } catch (error: any) {
    console.error("Claude API error:", error);
    throw new Error(`Claude API error: ${error.message}`);
  }
}
