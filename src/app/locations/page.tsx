import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/db/mongoose";
import Location from "@/models/Location";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";
import { LocationsClient } from "@/components/locations/LocationsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Locations",
  description:
    "Find an Atelier Brume coffee bar or slow-drip salon near you.",
};

export default async function LocationsPage() {
  await connectDB();
  const locations = await Location.find({ isActive: true })
    .sort({ isFeatured: -1, name: 1 })
    .lean();

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Store Locator"
        title="Our Coffee Bars"
        subtitle="Architectural salons crafted with travertine, oak, and calm daylight. Search by city or postcode."
      />
      <LocationsClient initialLocations={JSON.parse(JSON.stringify(locations))} />
    </div>
  );
}
