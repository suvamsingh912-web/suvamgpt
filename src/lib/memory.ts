import { prisma } from "@/lib/db";

export async function storeMemory(
  userId: string,
  key: string,
  value: string,
  type: "preference" | "fact" | "context" = "preference"
) {
  return prisma.memory.upsert({
    where: {
      userId_key: { userId, key },
    },
    update: { value, type },
    create: { userId, key, value, type },
  });
}

export async function getMemory(userId: string, key: string) {
  return prisma.memory.findUnique({
    where: { userId_key: { userId, key } },
  });
}

export async function getAllMemories(userId: string) {
  return prisma.memory.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
  });
}

export async function deleteMemory(userId: string, key: string) {
  return prisma.memory.delete({
    where: { userId_key: { userId, key } },
  });
}

export async function getUserPreferences(userId: string) {
  const memories = await prisma.memory.findMany({
    where: { userId, type: "preference" },
  });

  const preferences: Record<string, string> = {};
  memories.forEach((m) => {
    preferences[m.key] = m.value;
  });

  return preferences;
}

export function extractMemoryFromMessage(
  content: string,
  userId: string
): { key: string; value: string; type: "preference" | "fact" | "context" } | null {
  // Extract user preferences from messages
  // E.g., "my name is John" -> key: "user_name", value: "John"
  const preferences: { pattern: RegExp; key: string; type: "preference" | "fact" | "context" }[] = [
    { pattern: /my name is (.+?)(?:\.|!|\?|\n|$)/i, key: "user_name", type: "preference" },
    { pattern: /I am (.+?)(?:\.|!|\?|\n|$)/i, key: "user_name", type: "preference" },
    { pattern: /I(?:'ve| have) been learning (.+?)(?:\.|!|\?|\n|$)/i, key: "learning_topic", type: "preference" },
    { pattern: /I work as (?:an? )?(.+?)(?:\.|!|\?|\n|$)/i, key: "profession", type: "fact" },
    { pattern: /I(?:'m| am) from (.+?)(?:\.|!|\?|\n|$)/i, key: "location", type: "fact" },
    { pattern: /I like (.+?)(?:\.|!|\?|\n|$)/i, key: "interest", type: "preference" },
    { pattern: /my favorite (.+?) is (.+?)(?:\.|!|\?|\n|$)/i, key: "favorite_$1", type: "preference" },
  ];

  for (const pref of preferences) {
    const match = content.match(pref.pattern);
    if (match) {
      return {
        key: pref.key,
        value: match[1] || match[2] || match[0],
        type: pref.type,
      };
    }
  }

  return null;
}
