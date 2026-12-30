import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import Order from "@/models/Order";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await context.params;
    await connectDB();

    const order = await Order.findOne({
      orderNumber: orderNumber.toUpperCase(),
    }).lean();

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    return handleApiError(error);
  }
}
