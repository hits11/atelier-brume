import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { calculateOrderTotalsOnServer } from "@/lib/pricing";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { items, code } = body;

    if (!code || typeof code !== "string") {
      return NextResponse.json(
        { error: "Please enter a promo code." },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Add items to your bag before applying a code." },
        { status: 400 }
      );
    }

    await connectDB();

    const result = await calculateOrderTotalsOnServer(items, code);

    return NextResponse.json({
      valid: true,
      code: result.appliedCouponCode,
      subtotal: result.subtotal,
      discountAmount: result.discountAmount,
      taxAmount: result.taxAmount,
      finalTotal: result.finalTotal,
    });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("INVALID_COUPON:")) {
      return NextResponse.json(
        { error: error.message.replace("INVALID_COUPON:", "") },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Unable to validate coupon code" },
      { status: 400 }
    );
  }
}
