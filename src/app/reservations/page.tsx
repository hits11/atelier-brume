import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/db/mongoose";
import Location from "@/models/Location";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";
import { ReservationClient } from "@/components/reservations/ReservationClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Table Reservations",
  description:
    "Reserve a table at our slow-bar espresso salons or book a guided single-origin tasting.",
};

export default async function ReservationsPage({
  searchParams,
}: {
  searchParams: Promise<{ location?: string }>;
}) {
  const sp = await searchParams;
  await connectDB();
  const locations = await Location.find({ isActive: true })
    .sort({ isFeatured: -1, name: 1 })
    .lean();

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Salon Hospitality"
        title="Reserve a Table"
        subtitle="Book a quiet table at our travertine slow bar for morning pastry service or guided single-origin tasting flights."
      />
      <ReservationClient
        locations={JSON.parse(JSON.stringify(locations))}
        defaultLocationId={sp.location}
      />
    </div>
  );
}
