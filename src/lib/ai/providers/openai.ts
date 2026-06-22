type OpenAIClient = import("openai").default;

export async function generateChatCompletion(
  messages: { role: string; content: string }[],
  model: string = "gpt-4o",
  options?: {
    temperature?: number;
    maxTokens?: number;
    stream?: boolean;
  }
) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("OpenAI API key not configured");
    const OpenAI = (await import("openai")).default;
    const openai = new OpenAI({ apiKey });
    const response = await openai.chat.completions.create({
      model,
      messages: messages as any[],
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 4096,
      stream: options?.stream ?? false,
    });

    return response;
  } catch (error: any) {
    console.error("OpenAI API error:", error);
    throw new Error(`OpenAI API error: ${error.message}`);
  }
}

export async function createEmbedding(text: string) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("OpenAI API key not configured");
    const OpenAI = (await import("openai")).default;
    const openai = new OpenAI({ apiKey });
    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    });
    return response.data[0].embedding;
  } catch (error: any) {
    console.error("OpenAI embedding error:", error);
    throw new Error(`Embedding error: ${error.message}`);
  }
}

export async function generateImage(
  prompt: string,
  options?: {
    size?: "1024x1024" | "1792x1024" | "1024x1792";
    quality?: "standard" | "hd";
  }
) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("OpenAI API key not configured");
    const OpenAI = (await import("openai")).default;
    const openai = new OpenAI({ apiKey });
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt,
      n: 1,
      size: options?.size ?? "1024x1024",
      quality: options?.quality ?? "standard",
    });
    if (!response.data?.[0]?.url) {
      throw new Error("No image URL returned");
    }
    return response.data[0].url;
  } catch (error: any) {
    console.error("OpenAI image generation error:", error);
    throw new Error(`Image generation error: ${error.message}`);
  }
}

export async function analyzeImage(
  imageUrl: string,
  prompt: string = "Describe this image in detail."
) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("OpenAI API key not configured");
    const OpenAI = (await import("openai")).default;
    const openai = new OpenAI({ apiKey });
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "image_url", image_url: { url: imageUrl } },
          ],
        } as any,
      ],
      max_tokens: 4096,
    });

    return response.choices[0].message.content;
  } catch (error: any) {
    console.error("OpenAI vision error:", error);
    throw new Error(`Image analysis error: ${error.message}`);
  }
}
