import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";

export const metadata: Metadata = {
  title: "Our Coffee",
  description:
    "Discover Atelier Brume's roasting approach, seasonal espresso selections, and balanced flavor profiles.",
  alternates: { canonical: "/our-coffee" },
};

export default function OurCoffeePage() {
  const pillars = [
    {
      title: "Clarity & Sweetness",
      body: "We select green lots for clean sweetness and distinct terroir, cupping each roast sample before bringing it onto the bar.",
    },
    {
      title: "Balanced Roasting",
      body: "We avoid scorched dark profiles that hide origin character as well as sharp, underdeveloped roasts—aiming for caramelised sugars and a clean finish.",
    },
    {
      title: "Dialed for Milk & Black",
      body: "Each espresso is calibrated daily so it drinks cleanly as a pure double shot and pairs naturally with textured dairy or oat milk.",
    },
  ];

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="The Cup"
        title="Our Coffee"
        subtitle="Seasonal single-origin releases and balanced house espresso roasted for sweetness, clarity, and texture."
      />

      <section className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 py-14 md:py-20 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 space-y-2">
            <div className="relative aspect-[16/10] bg-sand/60 overflow-hidden border border-espresso/15">
              <Image
                src="/images/cinematic-ritual.jpg"
                alt="Freshly roasted specialty coffee beans"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
            <p className="text-[11px] text-espresso-ink/70">
              Photo slot (1600×1000): Roasted coffee beans cooling in tray.
            </p>
          </div>
          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-editorial text-4xl text-espresso leading-tight">
              Sweetness, clarity, and a lasting finish.
            </h2>
            <p className="text-sm md:text-base text-espresso-ink/80 leading-relaxed">
              From dense highland washed coffees to fruit-forward naturals, we
              roast to highlight the natural cocoa, nut, and stone-fruit notes
              inside each lot.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/coffee-origins"
                className="px-6 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2 hover:bg-coffee transition-colors"
              >
                <span>Explore Origins</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/menu"
                className="px-6 py-3.5 border border-espresso text-xs uppercase tracking-[0.2em] font-semibold hover:bg-sand/60 transition-colors"
              >
                Order Menu
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-espresso/15 pt-12">
          {pillars.map((pillar, i) => (
            <div
              key={pillar.title}
              className="pb-6 border-b border-espresso/15 space-y-3"
            >
              <span className="text-[11px] uppercase tracking-[0.24em] text-coffee">
                0{i + 1}
              </span>
              <h3 className="font-editorial text-3xl text-espresso">
                {pillar.title}
              </h3>
              <p className="text-sm text-espresso-ink/80 leading-relaxed">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
