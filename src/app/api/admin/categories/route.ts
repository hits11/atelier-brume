import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import Category from "@/models/Category";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean();
    return NextResponse.json({ categories });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();
    const category = await Category.create({
      name: body.name,
      slug: slugify(body.slug || body.name),
      description: body.description || "",
      image: body.image || "/images/drink-espresso.jpg",
      sortOrder: Number(body.sortOrder || 20),
      isActive: body.isActive ?? true,
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();
    const category = await Category.findByIdAndUpdate(
      body.id,
      {
        name: body.name,
        description: body.description,
        sortOrder: body.sortOrder,
        isActive: body.isActive,
      },
      { new: true }
    );
    return NextResponse.json({ category });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Category id required" }, { status: 400 });
    }
    await Category.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
