import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { searchWeb, extractWebContent } from "@/lib/search";
import { rateLimitByUser } from "@/lib/rate-limiter";
import { getCachedUserByEmail } from "@/lib/db-cache";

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

    // Rate limit: 20 searches per 60 seconds
    const rl = await rateLimitByUser(user.id, {
      interval: 60,
      maxRequests: 20,
    });

    if (!rl.success) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait.", retryAfter: rl.reset },
        { status: 429 }
      );
    }

    const { query, extractUrls } = await req.json();

    if (!query) {
      return NextResponse.json(
        { error: "Query is required" },
        { status: 400 }
      );
    }

    const results = await searchWeb(query);

    let extractedContent: Record<string, string> = {};
    if (extractUrls && results.length > 0) {
      for (const result of results.slice(0, 3)) {
        const content = await extractWebContent(result.url);
        if (content) {
          extractedContent[result.url] = content;
        }
      }
    }

    return NextResponse.json({
      results,
      extractedContent,
      query,
    });
  } catch (error: any) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
