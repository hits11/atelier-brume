import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import Location from "@/models/Location";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = req.nextUrl;
    const query = searchParams.get("q") || "";
    const city = searchParams.get("city") || "";
    const postcode = searchParams.get("postcode") || "";

    const filter: Record<string, unknown> = { isActive: true };

    if (city.trim()) {
      filter.city = new RegExp(city.trim(), "i");
    }
    if (postcode.trim()) {
      filter.postcode = new RegExp(postcode.trim(), "i");
    }
    if (query.trim()) {
      const regex = new RegExp(query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { name: regex },
        { city: regex },
        { postcode: regex },
        { address: regex },
      ];
    }

    const locations = await Location.find(filter)
      .sort({ isFeatured: -1, name: 1 })
      .lean();

    return NextResponse.json({ locations });
  } catch (error) {
    return handleApiError(error);
  }
}
