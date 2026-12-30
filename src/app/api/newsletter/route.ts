import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import NewsletterSubscriber from "@/models/NewsletterSubscriber";
import { newsletterSchema } from "@/lib/validations";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    if (!checkRateLimit(`newsletter:${ip}`, 10, 60_000).allowed) {
      return NextResponse.json(
        { error: "Please wait before submitting again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Valid email required" },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await NewsletterSubscriber.findOne({
      email: parsed.data.email,
    });

    if (existing) {
      existing.status = "subscribed";
      if (parsed.data.name) existing.name = parsed.data.name;
      await existing.save();
      return NextResponse.json({
        message: "You are subscribed to the Atelier Brume dispatch.",
      });
    }

    await NewsletterSubscriber.create({
      email: parsed.data.email,
      name: parsed.data.name,
      source: parsed.data.source || "website",
      status: "subscribed",
    });

    return NextResponse.json(
      { message: "Welcome to the Atelier Brume dispatch." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not complete subscription" },
      { status: 500 }
    );
  }
}
