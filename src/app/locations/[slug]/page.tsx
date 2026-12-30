import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail, Clock, Navigation, ArrowLeft, ArrowRight } from "lucide-react";
import { connectDB } from "@/db/mongoose";
import Location from "@/models/Location";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const loc = await Location.findOne({ slug, isActive: true }).lean();
  if (!loc) return { title: "Location Not Found" };
  return {
    title: loc.name,
    description: loc.description,
    alternates: { canonical: `/locations/${loc.slug}` },
  };
}

export default async function StoreDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await connectDB();
  const loc = await Location.findOne({ slug, isActive: true }).lean();
  if (!loc) notFound();

  return (
    <div className="bg-cream min-h-screen pt-24 md:pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 space-y-10">
        <Link
          href="/locations"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-coffee hover:text-espresso"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Locations</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-7 space-y-2">
            <div className="relative aspect-[16/10] bg-sand/60 overflow-hidden border border-espresso/15">
              <Image
                src={loc.image}
                alt={loc.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
              <span className="absolute top-4 left-4 bg-espresso text-cream text-[10px] uppercase tracking-[0.22em] px-3 py-1">
                Demo Location Data
              </span>
            </div>
            <p className="text-[11px] text-espresso-ink/70">
              Photo slot (1600×1000): Natural-light interior view of {loc.name} slow bar.
            </p>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.26em] text-coffee mb-2">
                {loc.city} · {loc.postcode}
              </p>
              <h1 className="font-editorial text-4xl sm:text-5xl text-espresso tracking-[-0.025em]">
                {loc.name}
              </h1>
            </div>

            <p className="text-sm md:text-base text-espresso-ink/80 leading-relaxed">
              {loc.description}
            </p>

            <div className="py-5 border-y border-espresso/15 space-y-3 text-sm">
              <p className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-coffee shrink-0 mt-0.5" />
                <span>{loc.address}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-coffee shrink-0" />
                <span>{loc.phone}</span>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-coffee shrink-0" />
                <span>{loc.email}</span>
              </p>
              <div className="pt-3 border-t border-espresso/10 space-y-1 text-xs">
                <p className="flex items-center gap-2 font-semibold uppercase tracking-[0.18em] text-coffee mb-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Opening Hours</span>
                </p>
                <p>Monday – Friday: {loc.openingHours.weekdays}</p>
                <p>Saturday: {loc.openingHours.saturday}</p>
                <p>Sunday: {loc.openingHours.sunday}</p>
              </div>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-coffee mb-2.5">
                Available Services
              </p>
              <div className="flex flex-wrap gap-2">
                {loc.services.map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1.5 border border-espresso/20 text-xs text-espresso"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/reservations?location=${loc._id.toString()}`}
                className="px-7 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-coffee transition-colors inline-flex items-center gap-2"
              >
                <span>Reserve a Table</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/order"
                className="px-7 py-3.5 border border-espresso text-xs uppercase tracking-[0.2em] font-semibold hover:bg-sand/60 transition-colors"
              >
                Order Pickup
              </Link>
              <a
                href={loc.directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-3.5 border border-espresso/25 text-xs uppercase tracking-[0.2em] inline-flex items-center gap-2 hover:border-espresso"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Map</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
