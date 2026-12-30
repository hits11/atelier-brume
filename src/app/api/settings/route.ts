import { NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import SiteSettings from "@/models/SiteSettings";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    await connectDB();
    const settings = await SiteSettings.findOne({ key: "default" }).lean();
    return NextResponse.json({ settings });
  } catch (error) {
    return handleApiError(error);
  }
}
