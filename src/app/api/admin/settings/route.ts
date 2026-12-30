import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import SiteSettings from "@/models/SiteSettings";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const settings = await SiteSettings.findOne({ key: "default" }).lean();
    return NextResponse.json({ settings });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();
    const settings = await SiteSettings.findOneAndUpdate(
      { key: "default" },
      body,
      { new: true, upsert: true }
    );
    return NextResponse.json({ settings });
  } catch (error) {
    return handleApiError(error);
  }
}
