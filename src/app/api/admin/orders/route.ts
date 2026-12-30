import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import Order from "@/models/Order";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const status = req.nextUrl.searchParams.get("status");
    const search = req.nextUrl.searchParams.get("search");

    const filter: Record<string, unknown> = {};
    if (status && status !== "All") {
      filter.orderStatus = status;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { orderNumber: regex },
        { "customerInfo.fullName": regex },
        { "customerInfo.email": regex },
        { pickupLocationName: regex },
      ];
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ orders });
  } catch (error) {
    return handleApiError(error);
  }
}
