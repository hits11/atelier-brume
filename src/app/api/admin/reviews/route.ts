import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import Review from "@/models/Review";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const reviews = await Review.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ reviews });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();
    const review = await Review.findByIdAndUpdate(
      body.id,
      {
        ...(typeof body.isApproved === "boolean"
          ? { isApproved: body.isApproved }
          : {}),
        ...(typeof body.isFeatured === "boolean"
          ? { isFeatured: body.isFeatured }
          : {}),
      },
      { new: true }
    );
    return NextResponse.json({ review });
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
    await Review.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
