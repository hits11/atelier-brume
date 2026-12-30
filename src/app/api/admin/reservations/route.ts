import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import Reservation from "@/models/Reservation";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const reservations = await Reservation.find()
      .sort({ date: -1, time: 1 })
      .lean();
    return NextResponse.json({ reservations });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();
    const reservation = await Reservation.findByIdAndUpdate(
      body.id,
      { status: body.status },
      { new: true }
    );
    return NextResponse.json({ reservation });
  } catch (error) {
    return handleApiError(error);
  }
}
