"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { BlogPostDTO } from "@/types";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "All",
  "Coffee Culture",
  "Brewing Guides",
  "Coffee Origins",
  "Lifestyle",
  "Behind the Scenes",
  "Brand Stories",
];

export function JournalClient({ posts }: { posts: BlogPostDTO[] }) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return posts;
    return posts.filter((p) => p.category === selectedCategory);
  }, [posts, selectedCategory]);

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 py-10 md:py-14 space-y-10">
      {/* Category Filter */}
      <div
        role="tablist"
        aria-label="Journal categories"
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3 md:flex-wrap border-b border-espresso/15"
      >
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat}
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              "px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] whitespace-nowrap border transition-colors",
              selectedCategory === cat
                ? "bg-espresso text-cream border-espresso font-semibold"
                : "bg-transparent text-espresso border-transparent hover:border-espresso/25"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Articles Grid */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center border border-espresso/15 bg-cream-soft">
          <h2 className="font-editorial text-3xl text-espresso mb-2">
            No essays in this category yet
          </h2>
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className="mt-3 px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.2em]"
          >
            View All Essays
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {filtered.map((post) => (
            <Link
              key={post._id}
              href={`/journal/${post.slug}`}
              className="group border-b border-espresso/15 pb-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="relative aspect-[4/3] bg-sand/60 overflow-hidden border border-espresso/12">
                  <Image
                    src={post.featuredImage}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-coffee mb-2">
                    <span>{post.category}</span>
                    <span>{post.readTimeMinutes} min read</span>
                  </div>
                  <h2 className="font-editorial text-2xl sm:text-3xl text-espresso leading-snug group-hover:text-coffee transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-sm text-espresso-ink/75 mt-2.5 leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-espresso/10 flex items-center justify-between text-xs text-coffee">
                <span>
                  {post.authorName} ·{" "}
                  {new Date(post.publishedAt).toLocaleDateString()}
                </span>
                <ArrowRight className="w-4 h-4 text-espresso" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
