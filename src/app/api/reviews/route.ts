import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import Review from "@/models/Review";
import { getAuthenticatedUser } from "@/lib/auth";
import { reviewSchema } from "@/lib/validations";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const productId = req.nextUrl.searchParams.get("productId");
    const featured = req.nextUrl.searchParams.get("featured");

    const filter: Record<string, unknown> = { isApproved: true };
    if (productId) filter.productId = productId;
    if (featured === "true") filter.isFeatured = true;

    const reviews = await Review.find(filter)
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(20)
      .lean();

    return NextResponse.json({ reviews });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review" },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await getAuthenticatedUser();

    const review = await Review.create({
      userId: user?._id,
      authorName: parsed.data.authorName,
      authorLocation: parsed.data.authorLocation,
      productId: parsed.data.productId || undefined,
      locationId: parsed.data.locationId || undefined,
      rating: parsed.data.rating,
      title: parsed.data.title,
      comment: parsed.data.comment,
      isApproved: true,
      isFeatured: false,
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
