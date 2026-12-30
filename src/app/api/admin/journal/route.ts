import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import BlogPost from "@/models/BlogPost";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const posts = await BlogPost.find().sort({ publishedAt: -1 }).lean();
    return NextResponse.json({ posts });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();
    const post = await BlogPost.create({
      title: body.title,
      slug: slugify(body.slug || body.title),
      excerpt: body.excerpt,
      content: body.content,
      featuredImage: body.featuredImage || "/images/brand-atelier.jpg",
      authorName: body.authorName || "Atelier Editorial",
      authorRole: body.authorRole || "Coffee Specialist",
      category: body.category,
      readTimeMinutes: Number(body.readTimeMinutes || 5),
      seoTitle: body.seoTitle || body.title,
      seoDescription: body.seoDescription || body.excerpt,
      isPublished: body.isPublished ?? true,
      isFeatured: body.isFeatured ?? false,
      publishedAt: new Date(),
    });
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();
    const { id, ...rest } = body;
    const post = await BlogPost.findByIdAndUpdate(id, rest, { new: true });
    return NextResponse.json({ post });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    await BlogPost.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
