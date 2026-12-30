import { NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import Category from "@/models/Category";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    await connectDB();
    const categories = await Category.find({ isActive: true })
      .sort({ sortOrder: 1, name: 1 })
      .lean();
    return NextResponse.json({ categories });
  } catch (error) {
    return handleApiError(error);
  }
}
