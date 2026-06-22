import { Pinecone } from "@pinecone-database/pinecone";
import { createEmbedding } from "./ai/providers/openai";

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY!,
});

const INDEX_NAME = process.env.PINECONE_INDEX || "suvamgpt";

export async function upsertVector(
  id: string,
  text: string,
  metadata: Record<string, any> = {}
) {
  try {
    const embedding = await createEmbedding(text);
    const index = pinecone.Index(INDEX_NAME);

    await index.upsert({
      records: [
        {
          id,
          values: embedding,
          metadata: {
            text,
            ...metadata,
          },
        },
      ],
    });

    return id;
  } catch (error: any) {
    console.error("Pinecone upsert error:", error);
    throw new Error(`Vector storage error: ${error.message}`);
  }
}

export async function searchVectors(
  query: string,
  topK: number = 5,
  filter?: Record<string, any>
) {
  try {
    const embedding = await createEmbedding(query);
    const index = pinecone.Index(INDEX_NAME);

    const results = await index.query({
      vector: embedding,
      topK,
      filter,
      includeMetadata: true,
    });

    return results.matches.map((match) => ({
      id: match.id,
      score: match.score,
      text: match.metadata?.text as string,
      metadata: match.metadata,
    }));
  } catch (error: any) {
    console.error("Pinecone search error:", error);
    return [];
  }
}

export async function deleteVector(id: string) {
  try {
    const index = pinecone.Index(INDEX_NAME);
    await index.deleteOne({ id });
  } catch (error: any) {
    console.error("Pinecone delete error:", error);
  }
}

export async function createIndexIfNotExists() {
  try {
    const indexes = await pinecone.listIndexes();
    const indexList = indexes.indexes ?? [];
    const exists = indexList.some((i: any) => i.name === INDEX_NAME);

    if (!exists) {
      await pinecone.createIndex({
        name: INDEX_NAME,
        dimension: 1536, // OpenAI embedding dimension
        metric: "cosine",
        spec: {
          serverless: {
            cloud: "aws",
            region: "us-east-1",
          },
        },
      });
    }
  } catch (error: any) {
    console.error("Pinecone index creation error:", error);
  }
}
