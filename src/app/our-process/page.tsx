import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";

export const metadata: Metadata = {
  title: "Our Process",
  description:
    "From green selection and slow drum roasting to calibrated bar extraction.",
  alternates: { canonical: "/our-process" },
};

const STEPS = [
  {
    num: "01",
    name: "Green Selection & Cupping",
    desc: "Every seasonal green lot is sample-roasted and tasted on the cupping table before joining our bar lineup.",
    image: "/images/origins-harvest.jpg",
    slot: "Photo slot (1600×1000): Green coffee sample tray and cupping bowls.",
  },
  {
    num: "02",
    name: "Slow Drum Roasting",
    desc: "We track moisture loss, yellowing, first crack, and development time carefully on each roast so sweetness builds evenly.",
    image: "/images/cinematic-ritual.jpg",
    slot: "Photo slot (1600×1000): Roaster trier and cooling tray.",
  },
  {
    num: "03",
    name: "Precision Pour & Extraction",
    desc: "Every dose is weighed to the gram at the bar, paired with clean filtered water and patient pour-over or espresso timing.",
    image: "/images/process-brewing.jpg",
    slot: "Photo slot (1600×1000): Hand pour-over spiral extraction.",
  },
];

export default function OurProcessPage() {
  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Methodology"
        title="Our Process"
        subtitle="Craft measured in attention, temperature control, and patience—from green seed to warm stoneware."
      />

      <section className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 py-14 md:py-20 space-y-16">
        {STEPS.map((step, i) => (
          <div
            key={step.num}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pb-14 border-b border-espresso/15"
          >
            <div
              className={`lg:col-span-6 space-y-4 ${
                i % 2 === 1 ? "lg:order-2" : ""
              }`}
            >
              <span className="font-editorial text-5xl text-coffee">
                {step.num}
              </span>
              <h2 className="font-editorial text-4xl md:text-5xl text-espresso">
                {step.name}
              </h2>
              <p className="text-base text-espresso-ink/80 leading-relaxed max-w-lg">
                {step.desc}
              </p>
            </div>
            <div
              className={`lg:col-span-6 space-y-2 ${
                i % 2 === 1 ? "lg:order-1" : ""
              }`}
            >
              <div className="relative aspect-[16/10] bg-sand/60 overflow-hidden border border-espresso/15">
                <Image
                  src={step.image}
                  alt={step.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
              </div>
              <p className="text-[11px] text-espresso-ink/70">{step.slot}</p>
            </div>
          </div>
        ))}

        <div className="text-center pt-2">
          <Link
            href="/menu"
            className="inline-block px-8 py-4 bg-espresso text-cream text-xs uppercase tracking-[0.22em] font-semibold hover:bg-coffee transition-colors"
          >
            View the Menu
          </Link>
        </div>
      </section>
    </div>
  );
}
