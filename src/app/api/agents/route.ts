import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { rateLimitByUser } from "@/lib/rate-limiter";
import { getCachedUserByEmail } from "@/lib/db-cache";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await getCachedUserByEmail(session.user.email);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const agents = await prisma.agent.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(agents);
  } catch (error: any) {
    console.error("Agents fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await getCachedUserByEmail(session.user.email);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Rate limit: 10 agent creations/modifications per minute
    const rl = await rateLimitByUser(user.id, {
      interval: 60,
      maxRequests: 10,
    });

    if (!rl.success) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait.", retryAfter: rl.reset },
        { status: 429 }
      );
    }

    const data = await req.json();
    const agent = await prisma.agent.create({
      data: {
        userId: user.id,
        name: data.name,
        description: data.description,
        systemPrompt: data.systemPrompt,
        model: data.model,
        provider: data.provider || "OPENAI",
        temperature: data.temperature || 0.7,
        tools: data.tools || [],
        isPublic: data.isPublic || false,
      },
    });

    return NextResponse.json(agent, { status: 201 });
  } catch (error: any) {
    console.error("Agent creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
