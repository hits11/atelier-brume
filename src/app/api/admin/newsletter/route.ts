import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import NewsletterSubscriber from "@/models/NewsletterSubscriber";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const subscribers = await NewsletterSubscriber.find()
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ subscribers });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    await NewsletterSubscriber.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
