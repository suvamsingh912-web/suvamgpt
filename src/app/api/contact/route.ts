import { NextResponse } from "next/server";
import { rateLimitByIp } from "@/lib/rate-limiter";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().min(1, "Name is required").max(200, "Name is too long"),
  email: z.string().email("Invalid email address"),
  company: z.string().max(200, "Company name is too long").optional().default("Not provided"),
  message: z
    .string()
    .min(1, "Message is required")
    .max(5000, "Message is too long (max 5000 characters)"),
});

export async function POST(req: Request) {
  try {
    // Rate limit by IP: 5 submissions per 10 minutes
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
      || req.headers.get("x-real-ip")
      || "unknown";

    const rl = await rateLimitByIp(ip, { interval: 600, maxRequests: 5 });

    if (!rl.success) {
      return NextResponse.json(
        {
          error: "Too many submissions. Please try again later.",
          retryAfter: rl.reset,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      return NextResponse.json(
        { error: `Invalid input: ${firstError.message}` },
        { status: 400 }
      );
    }

    const { name, email, company, message } = parsed.data;

    // In production, send this to your CRM/email system
    // e.g., SendGrid, Resend, or a Slack webhook
    console.log("Contact form submission:", {
      name,
      email,
      company,
      message,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Thank you for your inquiry. Our team will reach out within 24 hours.",
    });
  } catch (error: any) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
