import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import mongoose from "mongoose";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const { productId } = await req.json();

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json(
        { error: "Valid productId required" },
        { status: 400 }
      );
    }

    const exists = user.favouriteProducts.some(
      (id) => id.toString() === productId
    );

    if (exists) {
      user.favouriteProducts = user.favouriteProducts.filter(
        (id) => id.toString() !== productId
      );
    } else {
      user.favouriteProducts.push(new mongoose.Types.ObjectId(productId));
    }

    await user.save();

    return NextResponse.json({
      favourites: user.favouriteProducts.map((id) => id.toString()),
      isFavourite: !exists,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
