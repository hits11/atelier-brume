import type { MetadataRoute } from "next";
import { connectDB } from "@/db/mongoose";
import Product from "@/models/Product";
import BlogPost from "@/models/BlogPost";
import Location from "@/models/Location";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const staticRoutes = [
    "",
    "/menu",
    "/order",
    "/reservations",
    "/locations",
    "/journal",
    "/our-story",
    "/our-coffee",
    "/coffee-origins",
    "/our-process",
    "/loyalty",
    "/contact",
    "/faq",
    "/privacy-policy",
    "/terms",
    "/shipping-refund-policy",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/menu" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/menu" || route === "/order" ? 0.9 : 0.75,
  }));

  try {
    await connectDB();
    const [products, posts, locations] = await Promise.all([
      Product.find({ isAvailable: true }).select("slug updatedAt").lean(),
      BlogPost.find({ isPublished: true }).select("slug updatedAt").lean(),
      Location.find({ isActive: true }).select("slug updatedAt").lean(),
    ]);

    for (const p of products) {
      entries.push({
        url: `${baseUrl}/menu/${p.slug}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
    for (const post of posts) {
      entries.push({
        url: `${baseUrl}/journal/${post.slug}`,
        lastModified: post.updatedAt ? new Date(post.updatedAt) : new Date(),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
    for (const loc of locations) {
      entries.push({
        url: `${baseUrl}/locations/${loc.slug}`,
        lastModified: loc.updatedAt ? new Date(loc.updatedAt) : new Date(),
        changeFrequency: "monthly",
        priority: 0.75,
      });
    }
  } catch {
    // Fallback cleanly to static routes if DB is unreachable
  }

  return entries;
}
