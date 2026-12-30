import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import Inventory from "@/models/Inventory";
import Product from "@/models/Product";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const items = await Inventory.find()
      .populate({
        path: "product",
        model: Product,
        select: "name slug categoryName price isAvailable image",
      })
      .sort({ stockQuantity: 1 })
      .lean();
    return NextResponse.json({ inventory: items });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();
    const inv = await Inventory.findById(body.id);
    if (!inv) {
      return NextResponse.json({ error: "Inventory record not found" }, { status: 404 });
    }
    if (body.stockQuantity !== undefined) {
      inv.stockQuantity = Math.max(0, Number(body.stockQuantity));
      inv.lastRestockedAt = new Date();
    }
    if (body.lowStockThreshold !== undefined) {
      inv.lowStockThreshold = Math.max(0, Number(body.lowStockThreshold));
    }
    if (body.supplier !== undefined) {
      inv.supplier = body.supplier;
    }
    await inv.save();
    return NextResponse.json({ inventoryItem: inv });
  } catch (error) {
    return handleApiError(error);
  }
}
