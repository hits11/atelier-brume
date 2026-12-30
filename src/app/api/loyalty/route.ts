import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import SiteSettings from "@/models/SiteSettings";
import LoyaltyTransaction from "@/models/LoyaltyTransaction";
import Coupon from "@/models/Coupon";
import { getAuthenticatedUser, requireUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    await connectDB();
    const settings = await SiteSettings.findOne({ key: "default" }).lean();
    const user = await getAuthenticatedUser();

    let transactions: unknown[] = [];
    if (user) {
      transactions = await LoyaltyTransaction.find({ userId: user._id })
        .sort({ createdAt: -1 })
        .limit(30)
        .lean();
    }

    return NextResponse.json({
      config: {
        pointsPerDollar: settings?.loyaltyPointsPerDollar ?? 10,
        tiers: settings?.loyaltyTiers ?? {
          ritualistMin: 0,
          connoisseurMin: 500,
          atelierReserveMin: 1500,
        },
        rewardsCatalog: settings?.rewardsCatalog ?? [],
      },
      member: user
        ? {
            name: user.name,
            email: user.email,
            loyaltyPoints: user.loyaltyPoints,
            lifetimePoints: user.lifetimePoints,
            loyaltyTier: user.loyaltyTier,
          }
        : null,
      transactions,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const { rewardId } = await req.json();

    await connectDB();
    const settings = await SiteSettings.findOne({ key: "default" });
    const reward = settings?.rewardsCatalog.find((r) => r.id === rewardId);

    if (!reward) {
      return NextResponse.json(
        { error: "Selected reward was not found." },
        { status: 404 }
      );
    }

    if (user.loyaltyPoints < reward.pointsCost) {
      return NextResponse.json(
        {
          error: `You need ${reward.pointsCost - user.loyaltyPoints} more points to unlock this reward.`,
        },
        { status: 400 }
      );
    }

    user.loyaltyPoints -= reward.pointsCost;
    await user.save();

    const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const generatedCode = `${reward.discountCodePrefix}-${suffix}`;

    await Coupon.create({
      code: generatedCode,
      description: `Loyalty Reward: ${reward.name}`,
      discountType: reward.discountType,
      discountValue: reward.discountValue,
      minOrderAmount: 0,
      usageLimit: 1,
      usedCount: 0,
      isActive: true,
    });

    const transaction = await LoyaltyTransaction.create({
      userId: user._id,
      type: "redeem",
      points: -reward.pointsCost,
      description: `Redeemed "${reward.name}" — Code: ${generatedCode}`,
      rewardName: reward.name,
      balanceAfter: user.loyaltyPoints,
    });

    return NextResponse.json({
      couponCode: generatedCode,
      newBalance: user.loyaltyPoints,
      transaction,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
