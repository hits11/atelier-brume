import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import SiteSettings from "@/models/SiteSettings";
import LoyaltyTransaction from "@/models/LoyaltyTransaction";
import User from "@/models/User";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const [settings, transactions] = await Promise.all([
      SiteSettings.findOne({ key: "default" }).lean(),
      LoyaltyTransaction.find()
        .populate({ path: "userId", model: User, select: "name email" })
        .sort({ createdAt: -1 })
        .limit(40)
        .lean(),
    ]);
    return NextResponse.json({ settings, transactions });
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
      {
        ...(body.loyaltyPointsPerDollar !== undefined
          ? { loyaltyPointsPerDollar: Number(body.loyaltyPointsPerDollar) }
          : {}),
        ...(body.loyaltyTiers ? { loyaltyTiers: body.loyaltyTiers } : {}),
        ...(body.rewardsCatalog ? { rewardsCatalog: body.rewardsCatalog } : {}),
      },
      { new: true, upsert: true }
    );
    return NextResponse.json({ settings });
  } catch (error) {
    return handleApiError(error);
  }
}
