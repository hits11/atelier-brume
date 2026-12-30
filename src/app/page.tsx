import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/db/mongoose";
import Product from "@/models/Product";
import Location from "@/models/Location";
import BlogPost from "@/models/BlogPost";
import { HomeExperience } from "@/components/home/HomeExperience";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Atelier Brume | The Roast — Specialty Coffee Roastery & Slow Bar",
  description:
    "Follow a single coffee bean from green harvest through yellowing, first crack, roast profile, and into the cup at Atelier Brume.",
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  await connectDB();

  const [products, locations, posts] = await Promise.all([
    Product.find({ isAvailable: true }).sort({ sortOrder: 1 }).lean(),
    Location.find({ isActive: true }).sort({ isFeatured: -1, name: 1 }).lean(),
    BlogPost.find({ isPublished: true })
      .sort({ isFeatured: -1, publishedAt: -1 })
      .limit(3)
      .lean(),
  ]);

  const serializedProducts = JSON.parse(JSON.stringify(products));
  const serializedLocations = JSON.parse(JSON.stringify(locations));
  const signatureProducts = serializedProducts.filter(
    (p: { isSignature: boolean; isFeatured: boolean }) =>
      p.isSignature || p.isFeatured
  );

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    name: "Atelier Brume",
    description:
      "Small-batch specialty coffee roastery and slow bar offering online pickup ordering and table reservations.",
    url: baseUrl,
    servesCuisine: "Specialty Coffee, Matcha, Viennoiserie",
    hasMenu: `${baseUrl}/menu`,
    acceptsReservations: `${baseUrl}/reservations`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeExperience
        signatureProducts={signatureProducts.slice(0, 6)}
        locations={serializedLocations}
        posts={JSON.parse(JSON.stringify(posts))}
      />
    </>
  );
}
