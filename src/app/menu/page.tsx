import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/db/mongoose";
import Product from "@/models/Product";
import Category from "@/models/Category";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";
import { MenuCatalogClient } from "@/components/menu/MenuCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Coffee Menu",
  description:
    "Explore our specialty coffee, ceremonial Uji matcha, cold brew, and artisanal bakery menu available for express pickup.",
  alternates: { canonical: "/menu" },
  openGraph: {
    title: "Coffee Menu | Atelier Brume",
    description:
      "Espresso, filter pours, cold brew, matcha, and bakery crafted to order.",
    url: "/menu",
  },
};

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  await connectDB();

  const [products, categories] = await Promise.all([
    Product.find({ isAvailable: true }).sort({ sortOrder: 1, name: 1 }).lean(),
    Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean(),
  ]);

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="The Bar & Bakery"
        title="Our Complete Menu"
        subtitle="Crafted to order from seasonal single-origin coffees, ceremonial Uji matcha, and morning bakery."
      />
      <MenuCatalogClient
        initialProducts={JSON.parse(JSON.stringify(products))}
        categories={JSON.parse(JSON.stringify(categories))}
        initialCategory={sp.category || "all"}
      />
    </div>
  );
}
