import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/db/mongoose";
import BlogPost from "@/models/BlogPost";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";
import { JournalClient } from "@/components/journal/JournalClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Journal",
  description:
    "Essays on coffee culture, pour-over brewing guides, origin travelogues, and Atelier Brume stories.",
};

export default async function JournalPage() {
  await connectDB();
  const posts = await BlogPost.find({ isPublished: true })
    .sort({ isFeatured: -1, publishedAt: -1 })
    .lean();

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Editorial & Guides"
        title="The Journal"
        subtitle="Field notes from high-altitude harvests, technical brewing ratios, and reflections on slow morning hospitality."
      />
      <JournalClient posts={JSON.parse(JSON.stringify(posts))} />
    </div>
  );
}
