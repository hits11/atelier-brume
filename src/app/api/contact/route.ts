import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import ContactInquiry from "@/models/ContactInquiry";
import { contactSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid inquiry" },
        { status: 400 }
      );
    }

    await connectDB();
    const inquiry = await ContactInquiry.create(parsed.data);

    return NextResponse.json(
      {
        message: "Thank you. Our concierge team will respond within one business day.",
        id: inquiry._id,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to send message" },
      { status: 500 }
    );
  }
}
