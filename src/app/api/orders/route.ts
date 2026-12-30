import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import Order from "@/models/Order";
import Location from "@/models/Location";
import Coupon from "@/models/Coupon";
import Inventory from "@/models/Inventory";
import LoyaltyTransaction from "@/models/LoyaltyTransaction";
import { getAuthenticatedUser, requireUser } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validations";
import { calculateOrderTotalsOnServer, computeLoyaltyTier } from "@/lib/pricing";
import { generateOrderNumber } from "@/lib/utils";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const user = await requireUser();
    await connectDB();
    const orders = await Order.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ orders });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout details" },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await getAuthenticatedUser();

    const location = await Location.findById(parsed.data.pickupLocationId);
    if (!location || !location.isActive) {
      return NextResponse.json(
        { error: "Selected pickup location is unavailable." },
        { status: 400 }
      );
    }

    const totals = await calculateOrderTotalsOnServer(
      parsed.data.items,
      parsed.data.discountCode
    );

    const orderNumber = generateOrderNumber();
    const isInstantMockPaid =
      parsed.data.paymentMethod === "mock_card" ||
      parsed.data.paymentMethod === "mock_apple_pay";

    const earnedPoints = user
      ? Math.max(10, Math.round(totals.finalTotal * totals.pointsPerDollar))
      : 0;

    const order = await Order.create({
      orderNumber,
      userId: user?._id,
      customerInfo: parsed.data.customerInfo,
      orderType: "pickup",
      pickupLocationId: location._id,
      pickupLocationName: location.name,
      pickupDate: parsed.data.pickupDate,
      pickupTime: parsed.data.pickupTime,
      items: totals.pricedItems.map((pi) => ({
        productId: pi.product._id,
        name: pi.product.name,
        slug: pi.product.slug,
        image: pi.product.image,
        unitPrice: pi.unitPrice,
        quantity: pi.quantity,
        size: pi.size,
        temperature: pi.temperature,
        milk: pi.milk,
        extraShots: pi.extraShots,
        toppings: pi.toppings,
        notes: pi.notes,
        itemTotal: pi.itemTotal,
      })),
      subtotal: totals.subtotal,
      discountCode: totals.appliedCouponCode,
      discountAmount: totals.discountAmount,
      taxAmount: totals.taxAmount,
      finalTotal: totals.finalTotal,
      paymentMethod: parsed.data.paymentMethod,
      paymentStatus: isInstantMockPaid ? "paid" : "pending",
      paymentReference: `MOCK-${Date.now().toString(36).toUpperCase()}`,
      orderStatus: "Confirmed",
      loyaltyPointsEarned: earnedPoints,
      loyaltyPointsAwarded: Boolean(user && earnedPoints > 0),
      notes: parsed.data.notes,
    });

    // Update coupon usage count if applied
    if (totals.appliedCouponCode) {
      await Coupon.updateOne(
        { code: totals.appliedCouponCode },
        { $inc: { usedCount: 1 } }
      );
    }

    // Decrement inventory quantities safely
    for (const pi of totals.pricedItems) {
      const inv = await Inventory.findOne({ product: pi.product._id });
      if (inv) {
        inv.stockQuantity = Math.max(0, inv.stockQuantity - pi.quantity);
        await inv.save();
      }
    }

    // Award loyalty points to logged-in member
    if (user && earnedPoints > 0) {
      user.loyaltyPoints += earnedPoints;
      user.lifetimePoints += earnedPoints;
      user.loyaltyTier = computeLoyaltyTier(
        user.lifetimePoints,
        totals.loyaltyTiers
      );
      await user.save();

      await LoyaltyTransaction.create({
        userId: user._id,
        type: "earn",
        points: earnedPoints,
        description: `Pickup Order ${order.orderNumber}`,
        orderId: order._id,
        balanceAfter: user.loyaltyPoints,
      });
    }

    return NextResponse.json(
      {
        orderNumber: order.orderNumber,
        order,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.startsWith("INVALID_COUPON:")) {
        return NextResponse.json(
          { error: error.message.replace("INVALID_COUPON:", "") },
          { status: 400 }
        );
      }
      if (error.message.startsWith("PRODUCT_UNAVAILABLE:")) {
        return NextResponse.json(
          { error: "One or more selected items are currently unavailable." },
          { status: 400 }
        );
      }
    }
    return handleApiError(error);
  }
}
