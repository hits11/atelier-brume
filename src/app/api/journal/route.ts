import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import BlogPost from "@/models/BlogPost";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = req.nextUrl;
    const category = searchParams.get("category");
    const slug = searchParams.get("slug");

    if (slug) {
      const post = await BlogPost.findOne({ slug, isPublished: true }).lean();
      if (!post) {
        return NextResponse.json({ error: "Article not found" }, { status: 404 });
      }
      const related = await BlogPost.find({
        _id: { $ne: post._id },
        isPublished: true,
      })
        .sort({ publishedAt: -1 })
        .limit(3)
        .lean();
      return NextResponse.json({ post, related });
    }

    const filter: Record<string, unknown> = { isPublished: true };
    if (category && category !== "All") {
      filter.category = category;
    }

    const posts = await BlogPost.find(filter)
      .sort({ isFeatured: -1, publishedAt: -1 })
      .lean();

    return NextResponse.json({ posts });
  } catch (error) {
    return handleApiError(error);
  }
}
