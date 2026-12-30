import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/mongoose";
import Reservation from "@/models/Reservation";
import Location from "@/models/Location";
import { getAuthenticatedUser } from "@/lib/auth";
import { reservationSchema } from "@/lib/validations";
import { generateReservationCode } from "@/lib/utils";
import { handleApiError } from "@/lib/api-helpers";

const STANDARD_SLOTS = [
  "08:00 AM",
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
];

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = req.nextUrl;
    const locationId = searchParams.get("locationId");
    const date = searchParams.get("date");

    if (locationId && date) {
      const location = await Location.findById(locationId).lean();
      if (!location) {
        return NextResponse.json(
          { error: "Location not found" },
          { status: 404 }
        );
      }

      const existing = await Reservation.find({
        locationId,
        date,
        status: { $ne: "Cancelled" },
      }).lean();

      const slotUsage = new Map<string, number>();
      for (const r of existing) {
        slotUsage.set(r.time, (slotUsage.get(r.time) || 0) + r.guests);
      }

      const maxSeatsPerSlot = Math.max(8, Math.floor(location.seatingCapacity * 0.6));
      const slots = STANDARD_SLOTS.map((time) => {
        const bookedGuests = slotUsage.get(time) || 0;
        const remainingSeats = Math.max(0, maxSeatsPerSlot - bookedGuests);
        return {
          time,
          available: remainingSeats > 0,
          remainingSeats,
        };
      });

      return NextResponse.json({ slots, maxSeatsPerSlot });
    }

    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ reservations: [] });
    }

    const reservations = await Reservation.find({ userId: user._id })
      .sort({ date: -1, createdAt: -1 })
      .lean();

    return NextResponse.json({ reservations });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = reservationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid reservation request" },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await getAuthenticatedUser();

    const location = await Location.findById(parsed.data.locationId);
    if (!location || !location.isActive) {
      return NextResponse.json(
        { error: "Selected cafe location is unavailable." },
        { status: 400 }
      );
    }

    // Prevent double-booking or exceeding seating capacity for the same time slot
    const existingAtSlot = await Reservation.find({
      locationId: location._id,
      date: parsed.data.date,
      time: parsed.data.time,
      status: { $ne: "Cancelled" },
    });

    const duplicateEmail = existingAtSlot.some(
      (r) => r.email === parsed.data.email
    );
    if (duplicateEmail) {
      return NextResponse.json(
        {
          error:
            "You already hold a reservation for this date and time at this atelier.",
        },
        { status: 409 }
      );
    }

    const bookedSeats = existingAtSlot.reduce((sum, r) => sum + r.guests, 0);
    const maxSeatsPerSlot = Math.max(8, Math.floor(location.seatingCapacity * 0.6));

    if (bookedSeats + parsed.data.guests > maxSeatsPerSlot) {
      return NextResponse.json(
        {
          error:
            "This time slot does not have enough remaining seats. Please select another time.",
        },
        { status: 409 }
      );
    }

    const reservation = await Reservation.create({
      reservationCode: generateReservationCode(),
      userId: user?._id,
      locationId: location._id,
      locationName: location.name,
      date: parsed.data.date,
      time: parsed.data.time,
      guests: parsed.data.guests,
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      specialRequests: parsed.data.specialRequests,
      status: "Confirmed",
    });

    return NextResponse.json({ reservation }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
