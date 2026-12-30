import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import Product from "@/models/Product";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = req.nextUrl;
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "sortOrder";
    const featured = searchParams.get("featured");
    const signature = searchParams.get("signature");

    const filter: Record<string, unknown> = { isAvailable: true };

    if (category && category !== "all") {
      filter.categorySlug = category.toLowerCase();
    }
    if (featured === "true") {
      filter.isFeatured = true;
    }
    if (signature === "true") {
      filter.isSignature = true;
    }
    if (search && search.trim().length > 0) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { name: regex },
        { shortDescription: regex },
        { categoryName: regex },
        { tastingNotes: regex },
      ];
    }

    let sortObj: Record<string, 1 | -1> = { sortOrder: 1, createdAt: -1 };
    if (sort === "price-asc") sortObj = { price: 1 };
    else if (sort === "price-desc") sortObj = { price: -1 };
    else if (sort === "name-asc") sortObj = { name: 1 };
    else if (sort === "featured") sortObj = { isFeatured: -1, sortOrder: 1 };

    const products = await Product.find(filter).sort(sortObj).lean();
    return NextResponse.json({ products });
  } catch (error) {
    return handleApiError(error);
  }
}
