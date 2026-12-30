import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import Product from "@/models/Product";
import Category from "@/models/Category";
import Inventory from "@/models/Inventory";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const products = await Product.find().sort({ sortOrder: 1, createdAt: -1 }).lean();
    return NextResponse.json({ products });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();

    const category = await Category.findById(body.categoryId);
    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 400 });
    }

    const slug = body.slug ? slugify(body.slug) : slugify(body.name);
    const product = await Product.create({
      name: body.name,
      slug,
      shortDescription: body.shortDescription,
      description: body.description,
      image: body.image || "/images/drink-espresso.jpg",
      price: Number(body.price),
      category: category._id,
      categoryName: category.name,
      categorySlug: category.slug,
      temperatureOptions: body.temperatureOptions?.length
        ? body.temperatureOptions
        : ["Hot", "Iced"],
      tastingNotes: Array.isArray(body.tastingNotes)
        ? body.tastingNotes
        : String(body.tastingNotes || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
      origin: body.origin || "Single-Origin Blend",
      roastLevel: body.roastLevel || "Medium",
      isAvailable: body.isAvailable ?? true,
      isFeatured: body.isFeatured ?? false,
      isSignature: body.isSignature ?? false,
    });

    await Inventory.create({
      product: product._id,
      sku: `BRM-${Date.now().toString().slice(-5)}`,
      stockQuantity: Number(body.initialStock ?? 60),
      lowStockThreshold: 15,
      unit: "servings",
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
