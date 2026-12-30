import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";

export const metadata: Metadata = {
  title: "Coffee Origins",
  description:
    "Explore the classic growing regions and processing traditions represented on the Atelier Brume bar.",
  alternates: { canonical: "/coffee-origins" },
};

const ORIGINS = [
  {
    region: "Guji, Ethiopia",
    process: "Natural Process",
    notes: "White Jasmine · Peach · Bergamot",
    story:
      "Whole coffee cherries are dried slowly on raised beds to highlight floral aromatics and bright stone-fruit sweetness.",
  },
  {
    region: "Huila, Colombia",
    process: "Washed Process",
    notes: "Roasted Hazelnut · Panela · Milk Chocolate",
    story:
      "Clean mountain fermentation brings out rounded caramel sweetness and a cocoa spine suited to espresso and milk pours.",
  },
  {
    region: "Nyeri, Kenya",
    process: "Washed Process",
    notes: "Blackcurrant · Hibiscus · Blood Orange",
    story:
      "Cool-water washing yields crisp citrus clarity and juicy berry acidity that shine in filter and cold-brew pours.",
  },
  {
    region: "Uji, Kyoto, Japan",
    process: "Stone-Milled Tencha",
    notes: "Sweet Pistachio · Umami · Velvet Cream",
    story:
      "Shade-grown spring tencha leaves slowly milled on granite for vivid green colour and gentle savoury sweetness.",
  },
];

export default function CoffeeOriginsPage() {
  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Regions & Process"
        title="Coffee Origins"
        subtitle="Classic growing regions and post-harvest traditions that shape the seasonal tastes on our bar."
      />

      <section className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 py-14 md:py-20 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-2">
            <div className="relative aspect-[4/5] bg-sand/60 overflow-hidden border border-espresso/15">
              <Image
                src="/images/origins-harvest.jpg"
                alt="Harvested coffee cherries drying on raised beds"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
            <p className="text-[11px] text-espresso-ink/70">
              Photo slot (1200×1500): Green parchment and drying cherries in soft daylight.
            </p>
          </div>
          <div className="lg:col-span-7 divide-y divide-espresso/15 border-y border-espresso/15">
            {ORIGINS.map((o) => (
              <div key={o.region} className="py-7 space-y-2.5">
                <span className="text-[10px] uppercase tracking-[0.22em] text-coffee block">
                  {o.process}
                </span>
                <h2 className="font-editorial text-3xl text-espresso">
                  {o.region}
                </h2>
                <p className="text-xs font-semibold text-coffee tracking-wide">
                  {o.notes}
                </p>
                <p className="text-sm text-espresso-ink/80 leading-relaxed max-w-xl">
                  {o.story}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center pt-2">
          <Link
            href="/our-process"
            className="inline-block px-8 py-4 bg-espresso text-cream text-xs uppercase tracking-[0.22em] font-semibold hover:bg-coffee transition-colors"
          >
            Continue to Our Process
          </Link>
        </div>
      </section>
    </div>
  );
}
