import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/db/mongoose";
import Location from "@/models/Location";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your Atelier Brume pickup order.",
};

export default async function CheckoutPage() {
  await connectDB();
  const locations = await Location.find({ isActive: true })
    .sort({ isFeatured: -1, name: 1 })
    .lean();

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Pickup Checkout"
        title="Finalize Your Ritual"
        subtitle="All prices, discounts, and taxes are verified directly on our local server."
      />
      <CheckoutClient locations={JSON.parse(JSON.stringify(locations))} />
    </div>
  );
}
