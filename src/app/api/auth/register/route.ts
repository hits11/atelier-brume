import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import User from "@/models/User";
import LoyaltyTransaction from "@/models/LoyaltyTransaction";
import {
  hashPassword,
  signSessionToken,
  getSessionCookieOptions,
} from "@/lib/auth";
import { registerSchema } from "@/lib/validations";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const limit = checkRateLimit(`register:${ip}`, 10, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again shortly." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration details" },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await User.findOne({ email: parsed.data.email });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const welcomePoints = 100;

    const user = await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      phone: parsed.data.phone,
      role: "customer",
      loyaltyPoints: welcomePoints,
      lifetimePoints: welcomePoints,
      loyaltyTier: "Ritualist",
    });

    await LoyaltyTransaction.create({
      userId: user._id,
      type: "earn",
      points: welcomePoints,
      description: "Atelier Brume Welcome Ritual Bonus",
      balanceAfter: welcomePoints,
    });

    const token = await signSessionToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    });

    const response = NextResponse.json(
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          loyaltyPoints: user.loyaltyPoints,
          loyaltyTier: user.loyaltyTier,
        },
      },
      { status: 201 }
    );

    response.cookies.set(getSessionCookieOptions().name, token, getSessionCookieOptions());
    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Could not create account" },
      { status: 500 }
    );
  }
}
