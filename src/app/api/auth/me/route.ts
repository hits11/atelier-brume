import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser, requireUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { profileUpdateSchema } from "@/lib/validations";
import Product from "@/models/Product";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ user: null });
    }
    await user.populate({
      path: "favouriteProducts",
      model: Product,
      select: "name slug image price categoryName shortDescription",
    });

    return NextResponse.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || "",
        savedAddresses: user.savedAddresses,
        favouriteProducts: user.favouriteProducts,
        loyaltyPoints: user.loyaltyPoints,
        lifetimePoints: user.lifetimePoints,
        loyaltyTier: user.loyaltyTier,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const parsed = profileUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile data" },
        { status: 400 }
      );
    }

    user.name = parsed.data.name;
    if (parsed.data.phone !== undefined) {
      user.phone = parsed.data.phone;
    }
    if (parsed.data.savedAddresses !== undefined) {
      user.savedAddresses = parsed.data.savedAddresses;
    }

    await user.save();

    return NextResponse.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || "",
        savedAddresses: user.savedAddresses,
        loyaltyPoints: user.loyaltyPoints,
        lifetimePoints: user.lifetimePoints,
        loyaltyTier: user.loyaltyTier,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
