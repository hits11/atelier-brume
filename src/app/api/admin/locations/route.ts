import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import Location from "@/models/Location";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const locations = await Location.find().sort({ name: 1 }).lean();
    return NextResponse.json({ locations });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();
    const location = await Location.create({
      ...body,
      slug: slugify(body.slug || body.name),
      isDemo: true,
    });
    return NextResponse.json({ location }, { status: 201 });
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
    const location = await Location.findByIdAndUpdate(id, rest, { new: true });
    return NextResponse.json({ location });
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
    await Location.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
