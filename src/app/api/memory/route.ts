import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { storeMemory, getAllMemories, deleteMemory } from "@/lib/memory";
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

    const memories = await getAllMemories(user.id);
    return NextResponse.json(memories);
  } catch (error: any) {
    console.error("Memory fetch error:", error);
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

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Rate limit: 30 memory operations per minute
    const rl = await rateLimitByUser(user.id, {
      interval: 60,
      maxRequests: 30,
    });

    if (!rl.success) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait.", retryAfter: rl.reset },
        { status: 429 }
      );
    }

    const { key, value, type } = await req.json();
    const memory = await storeMemory(user.id, key, value, type);

    return NextResponse.json(memory, { status: 201 });
  } catch (error: any) {
    console.error("Memory store error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await getCachedUserByEmail(session.user.email);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Rate limit: 30 memory operations per minute
    const rl = await rateLimitByUser(user.id, {
      interval: 60,
      maxRequests: 30,
    });

    if (!rl.success) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait.", retryAfter: rl.reset },
        { status: 429 }
      );
    }

    const { key } = await req.json();
    await deleteMemory(user.id, key);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Memory delete error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
