import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import Product from "@/models/Product";
import Review from "@/models/Review";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    await connectDB();

    const product = await Product.findOne({ slug }).lean();
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const [related, reviews] = await Promise.all([
      Product.find({
        _id: { $ne: product._id },
        isAvailable: true,
        $or: [
          { categorySlug: product.categorySlug },
          { isSignature: true },
        ],
      })
        .sort({ isFeatured: -1, sortOrder: 1 })
        .limit(4)
        .lean(),
      Review.find({ productId: product._id, isApproved: true })
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    return NextResponse.json({ product, related, reviews });
  } catch (error) {
    return handleApiError(error);
  }
}
