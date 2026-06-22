import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();
    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [
      totalUsers,
      totalConversations,
      totalMessages,
      totalFiles,
      recentUsers,
      usageStats,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.conversation.count(),
      prisma.message.count(),
      prisma.file.count(),
      prisma.user.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, email: true, createdAt: true, role: true, plan: true },
      }),
      prisma.usageLog.groupBy({
        by: ["action"],
        _count: true,
        orderBy: { _count: { action: "desc" } },
      }),
    ]);

    return NextResponse.json({
      stats: {
        totalUsers,
        totalConversations,
        totalMessages,
        totalFiles,
      },
      recentUsers,
      usageStats: usageStats.map((u) => ({
        action: u.action,
        count: u._count,
      })),
    });
  } catch (error: any) {
    console.error("Admin stats error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
