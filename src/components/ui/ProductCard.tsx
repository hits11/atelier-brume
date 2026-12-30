"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Check, ArrowUpRight } from "lucide-react";
import { ProductDTO } from "@/types";
import { useCart } from "@/context/CartContext";
import { formatCurrency, cn } from "@/lib/utils";

export function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  function handleQuickAdd() {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <article className="group flex flex-col border-b border-espresso/15 pb-6">
      <Link
        href={`/menu/${product.slug}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-sand/60 border border-espresso/12"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        {product.isSignature && (
          <span className="absolute top-3 left-3 bg-espresso text-cream text-[10px] uppercase tracking-[0.2em] px-2.5 py-1">
            Signature
          </span>
        )}
      </Link>

      <div className="pt-4 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.22em] text-coffee mb-1.5">
            <span>{product.categoryName}</span>
            {product.origin && (
              <span className="text-espresso-ink/75 truncate max-w-[140px]">
                {product.origin}
              </span>
            )}
          </div>
          <Link href={`/menu/${product.slug}`} className="block group/title">
            <h3 className="font-editorial text-2xl sm:text-[26px] text-espresso leading-tight group-hover/title:text-coffee transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs sm:text-sm text-espresso-ink/75 mt-2 leading-relaxed line-clamp-2">
            {product.shortDescription}
          </p>
        </div>

        <div className="pt-3 border-t border-espresso/10 flex items-center justify-between gap-3">
          <span className="font-editorial text-xl text-espresso tabular-nums">
            {formatCurrency(product.price)}
          </span>
          <div className="flex items-center gap-2">
            <Link
              href={`/menu/${product.slug}`}
              aria-label={`Customise ${product.name}`}
              className="p-2.5 border border-espresso/20 text-espresso hover:border-espresso transition-colors"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleQuickAdd}
              className={cn(
                "inline-flex items-center gap-1.5 px-4 py-2.5 text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors",
                added
                  ? "bg-roasted text-cream"
                  : "bg-espresso text-cream hover:bg-coffee"
              )}
            >
              {added ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
