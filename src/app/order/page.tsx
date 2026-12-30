import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import { connectDB } from "@/db/mongoose";
import Location from "@/models/Location";
import Product from "@/models/Product";
import Category from "@/models/Category";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";
import { MenuCatalogClient } from "@/components/menu/MenuCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Online Ordering",
  description:
    "Order specialty coffee and bakery items ahead for express atelier pickup.",
};

export default async function OnlineOrderPage() {
  await connectDB();
  const [locations, products, categories] = await Promise.all([
    Location.find({ isActive: true }).sort({ isFeatured: -1 }).lean(),
    Product.find({ isAvailable: true }).sort({ sortOrder: 1 }).lean(),
    Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
  ]);

  const serializedLocations = JSON.parse(JSON.stringify(locations));

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Express Pickup"
        title="Order Ahead"
        subtitle="Customise each pour, choose your demo pickup bar at checkout, and collect fresh from the counter."
      />

      <div className="border-b border-espresso/15 bg-sand/55">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.22em] text-coffee font-medium">
              Active Pickup Bars (Demo Locations)
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-espresso-ink">
              {serializedLocations.map(
                (loc: { _id: string; name: string }) => (
                  <span
                    key={loc._id}
                    className="inline-flex items-center gap-1.5"
                  >
                    <MapPin className="w-3.5 h-3.5 text-coffee" />
                    <span>{loc.name}</span>
                  </span>
                )
              )}
            </div>
          </div>
          <Link
            href="/cart"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-coffee transition-colors shrink-0"
          >
            <span>Review Bag &amp; Checkout</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <MenuCatalogClient
        initialProducts={JSON.parse(JSON.stringify(products))}
        categories={JSON.parse(JSON.stringify(categories))}
      />
    </div>
  );
}
