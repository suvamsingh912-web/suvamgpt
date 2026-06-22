import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateImage } from "@/lib/ai/providers/openai";
import { prisma } from "@/lib/db";
import { rateLimitByUser } from "@/lib/rate-limiter";
import { getCachedUserByEmail } from "@/lib/db-cache";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { prompt, size, quality } = await req.json();

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    const user = await getCachedUserByEmail(session.user.email);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Rate limit: 10 image generations per 5 minutes
    const rl = await rateLimitByUser(user.id, {
      interval: 300,
      maxRequests: 10,
    });

    if (!rl.success) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait.", retryAfter: rl.reset },
        { status: 429 }
      );
    }

    const imageUrl = await generateImage(prompt, { size, quality });

    await prisma.usageLog.create({
      data: {
        userId: user.id,
        action: "image_generation",
        metadata: { prompt, size, quality },
      },
    });

    return NextResponse.json({ url: imageUrl, prompt });
  } catch (error: any) {
    console.error("Image generation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate image" },
      { status: 500 }
    );
  }
}
