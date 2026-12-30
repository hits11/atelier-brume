import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "The vision behind Atelier Brume — quiet architectural space, small-batch roasting, and unhurried slow-bar service.",
  alternates: { canonical: "/our-story" },
};

export default function OurStoryPage() {
  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Founded on Restraint"
        title="Our Story"
        subtitle="Atelier Brume treats daily coffee as an architectural pause—pairing small-batch roasting with calm rooms built to age gracefully."
      />

      <section className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 py-14 md:py-20 space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-2">
            <div className="relative aspect-[4/5] bg-sand/60 overflow-hidden border border-espresso/15">
              <Image
                src="/images/brand-atelier.jpg"
                alt="Atelier Brume limestone coffee counter"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
            </div>
            <p className="text-[11px] text-espresso-ink/70">
              Photo slot (1200×1500): Interior view of the slow-bar counter in daylight.
            </p>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.24em] text-coffee">
              01 · The Slow Bar
            </p>
            <h2 className="font-editorial text-4xl md:text-5xl text-espresso leading-tight">
              A quiet room away from rushed counters.
            </h2>
            <p className="text-base text-espresso-ink/80 leading-relaxed">
              Every material in our salons is chosen to feel grounded: honed
              limestone, warm timber, brushed metal, and handmade stoneware. We
              keep our rooms uncluttered so the ritual of a morning espresso or
              filter pour takes center stage.
            </p>
            <p className="text-base text-espresso-ink/80 leading-relaxed">
              Rather than holding fixed year-round blends, our menu moves with
              fresh seasonal arrivals—roasted in small batches and calibrated
              each morning at the bar.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 pt-6 border-t border-espresso/15">
              <div>
                <span className="font-editorial text-2xl sm:text-3xl text-espresso block">
                  Small Batch
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-coffee mt-1 block">
                  Daily Roasting
                </span>
              </div>
              <div>
                <span className="font-editorial text-2xl sm:text-3xl text-espresso block">
                  Seasonal
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-coffee mt-1 block">
                  Rotating Menu
                </span>
              </div>
              <div>
                <span className="font-editorial text-2xl sm:text-3xl text-espresso block">
                  Made to Order
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-coffee mt-1 block">
                  Filter &amp; Espresso
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 sm:p-12 md:p-16 bg-espresso text-cream grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-[11px] uppercase tracking-[0.26em] text-caramel-light">
              Visit the Bar
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl">
              Reserve a counter seat or order ahead for pickup.
            </h2>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <Link
              href="/reservations"
              className="px-7 py-4 bg-cream text-espresso text-xs uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2 hover:bg-caramel hover:text-espresso transition-colors"
            >
              <span>Reserve Table</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
