"use client";

import React, { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { CategoryDTO, ProductDTO } from "@/types";
import { ProductCard } from "@/components/ui/ProductCard";
import { cn } from "@/lib/utils";

interface MenuCatalogClientProps {
  initialProducts: ProductDTO[];
  categories: CategoryDTO[];
  initialCategory?: string;
}

export function MenuCatalogClient({
  initialProducts,
  categories,
  initialCategory = "all",
}: MenuCatalogClientProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<
    "featured" | "price-asc" | "price-desc" | "name-asc"
  >("featured");

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      const catMatch =
        selectedCategory === "all" || p.categorySlug === selectedCategory;
      const searchMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.tastingNotes.some((n) => n.toLowerCase().includes(q));
      return catMatch && searchMatch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "name-asc") return a.name.localeCompare(b.name);
      return Number(b.isFeatured) - Number(a.isFeatured);
    });
  }, [initialProducts, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 py-10 md:py-14 space-y-8">
      {/* Search, Count, and Sort */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between pb-6 border-b border-espresso/15">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-coffee absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search espresso, matcha, pastries..."
            aria-label="Search menu items"
            className="w-full pl-10 pr-9 py-3 bg-cream-soft border border-espresso/20 text-sm text-espresso placeholder:text-espresso-ink/55 focus:outline-none focus:border-espresso"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-espresso/60 hover:text-espresso"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between md:justify-end gap-5">
          <span
            aria-live="polite"
            className="text-xs uppercase tracking-[0.18em] text-coffee tabular-nums"
          >
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "item" : "items"}
          </span>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="menu-sort"
              className="text-xs uppercase tracking-[0.18em] text-coffee"
            >
              Sort
            </label>
            <select
              id="menu-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as
                    | "featured"
                    | "price-asc"
                    | "price-desc"
                    | "name-asc"
                )
              }
              className="px-3.5 py-2.5 bg-cream-soft border border-espresso/20 text-xs uppercase tracking-[0.14em] text-espresso focus:outline-none focus:border-espresso"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Alphabetical</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter Strip (Horizontal scroll on mobile, clean wrap on desktop) */}
      <div
        role="tablist"
        aria-label="Menu categories"
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 md:flex-wrap border-b border-espresso/12"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === "all"}
          onClick={() => setSelectedCategory("all")}
          className={cn(
            "px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] whitespace-nowrap transition-colors border",
            selectedCategory === "all"
              ? "bg-espresso text-cream border-espresso font-semibold"
              : "bg-transparent text-espresso-ink border-transparent hover:border-espresso/25"
          )}
        >
          All ({initialProducts.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat.slug}
            onClick={() => setSelectedCategory(cat.slug)}
            className={cn(
              "px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] whitespace-nowrap transition-colors border",
              selectedCategory === cat.slug
                ? "bg-espresso text-cream border-espresso font-semibold"
                : "bg-transparent text-espresso-ink border-transparent hover:border-espresso/25"
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Results Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center border border-espresso/15 bg-cream-soft px-6">
          <h2 className="font-editorial text-3xl text-espresso mb-2">
            No menu items match your filter
          </h2>
          <p className="text-sm text-espresso-ink/75 mb-6">
            Clear your search or switch back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
            }}
            className="px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-coffee transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
