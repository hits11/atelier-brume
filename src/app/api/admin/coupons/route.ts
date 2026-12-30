import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import Coupon from "@/models/Coupon";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ coupons });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();
    const coupon = await Coupon.create({
      code: String(body.code).toUpperCase().trim(),
      description: body.description,
      discountType: body.discountType,
      discountValue: Number(body.discountValue),
      minOrderAmount: Number(body.minOrderAmount || 0),
      maxDiscountAmount: body.maxDiscountAmount
        ? Number(body.maxDiscountAmount)
        : undefined,
      usageLimit: Number(body.usageLimit || 500),
      isActive: body.isActive ?? true,
    });
    return NextResponse.json({ coupon }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();
    const coupon = await Coupon.findByIdAndUpdate(
      body.id,
      { isActive: body.isActive },
      { new: true }
    );
    return NextResponse.json({ coupon });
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
    await Coupon.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
