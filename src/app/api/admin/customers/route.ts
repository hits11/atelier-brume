import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import User from "@/models/User";
import Order from "@/models/Order";
import LoyaltyTransaction from "@/models/LoyaltyTransaction";
import { computeLoyaltyTier } from "@/lib/pricing";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    const [customers, orderStats] = await Promise.all([
      User.find({ role: "customer" }).sort({ createdAt: -1 }).lean(),
      Order.aggregate([
        { $match: { userId: { $exists: true, $ne: null } } },
        {
          $group: {
            _id: "$userId",
            orderCount: { $sum: 1 },
            totalSpent: { $sum: "$finalTotal" },
          },
        },
      ]),
    ]);

    const statMap = new Map(
      orderStats.map((s) => [s._id.toString(), s])
    );

    const enriched = customers.map((c) => {
      const stat = statMap.get(c._id.toString());
      return {
        ...c,
        orderCount: stat?.orderCount ?? 0,
        totalSpent: Math.round((stat?.totalSpent ?? 0) * 100) / 100,
      };
    });

    return NextResponse.json({ customers: enriched });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();

    const user = await User.findById(body.userId);
    if (!user) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    if (typeof body.isActive === "boolean") {
      user.isActive = body.isActive;
    }

    if (typeof body.pointsAdjustment === "number" && body.pointsAdjustment !== 0) {
      const delta = Math.round(body.pointsAdjustment);
      user.loyaltyPoints = Math.max(0, user.loyaltyPoints + delta);
      if (delta > 0) {
        user.lifetimePoints += delta;
      }
      user.loyaltyTier = computeLoyaltyTier(user.lifetimePoints);

      await LoyaltyTransaction.create({
        userId: user._id,
        type: "adjust",
        points: delta,
        description: body.reason || "Administrator loyalty adjustment",
        balanceAfter: user.loyaltyPoints,
      });
    }

    await user.save();
    return NextResponse.json({ customer: user });
  } catch (error) {
    return handleApiError(error);
  }
}
