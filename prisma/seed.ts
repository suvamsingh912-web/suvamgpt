import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123!", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@suvamgpt.com" },
    update: { passwordHash: adminPassword },
    create: {
      name: "Admin",
      email: "admin@suvamgpt.com",
      passwordHash: adminPassword,
      role: "ADMIN",
      plan: "PRO",
      credits: 10000,
    },
  });
  console.log(`Created admin user: ${admin.email}`);

  // Create demo user
  const demoPassword = await bcrypt.hash("demo123!", 12);
  const demo = await prisma.user.upsert({
    where: { email: "demo@suvamgpt.com" },
    update: { passwordHash: demoPassword },
    create: {
      name: "Demo User",
      email: "demo@suvamgpt.com",
      passwordHash: demoPassword,
      role: "USER",
      plan: "FREE",
      credits: 100,
    },
  });
  console.log(`Created demo user: ${demo.email}`);

  // Create sample conversation
  const conversation = await prisma.conversation.create({
    data: {
      title: "Welcome to SuvamGPT!",
      userId: demo.id,
      model: "gpt-4o",
      provider: "OPENAI",
      messages: {
        create: [
          {
            role: "user",
            content: "Hello! What can you help me with?",
          },
          {
            role: "assistant",
            content:
              "Welcome to SuvamGPT! I'm your AI assistant powered by multiple cutting-edge models. I can help you with:\n\n- **Writing & Editing**: Essays, emails, creative writing\n- **Code**: Generate, debug, and explain code in any language\n- **Analysis**: Analyze documents, data, and images\n- **Research**: Search the web and summarize findings\n- **Brainstorming**: Ideas, plans, and creative solutions\n\nWhat would you like to explore today?",
          },
        ],
      },
    },
  });
  console.log(`Created sample conversation: ${conversation.title}`);

  // Create sample agent
  await prisma.agent.create({
    data: {
      userId: demo.id,
      name: "Code Helper",
      description: "Expert programming assistant",
      systemPrompt:
        "You are an expert programming assistant. Help users write, debug, and understand code. Provide clear explanations with examples.",
      model: "gpt-4o",
      provider: "OPENAI",
      temperature: 0.5,
      tools: ["code_interpreter"],
    },
  });
  console.log("Created sample agent");

  // Create sample memories
  await prisma.memory.upsert({
    where: { userId_key: { userId: demo.id, key: "user_name" } },
    update: { value: "Demo User" },
    create: {
      userId: demo.id,
      key: "user_name",
      value: "Demo User",
      type: "preference",
    },
  });
  console.log("Created sample memories");

  console.log("\nSeeding complete!");
  console.log("\nDemo accounts:");
  console.log("  Admin: admin@suvamgpt.com / admin123!");
  console.log("  Demo:  demo@suvamgpt.com  / demo123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
