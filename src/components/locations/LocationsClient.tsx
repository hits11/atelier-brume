"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Clock, Phone, Navigation, Search, ArrowRight } from "lucide-react";
import { LocationDTO } from "@/types";

export function LocationsClient({
  initialLocations,
}: {
  initialLocations: LocationDTO[];
}) {
  const [cityQuery, setCityQuery] = useState("");
  const [postcodeQuery, setPostcodeQuery] = useState("");

  const filtered = useMemo(() => {
    const cq = cityQuery.trim().toLowerCase();
    const pq = postcodeQuery.trim().toLowerCase();
    return initialLocations.filter((loc) => {
      const matchCity =
        !cq ||
        loc.city.toLowerCase().includes(cq) ||
        loc.name.toLowerCase().includes(cq) ||
        loc.address.toLowerCase().includes(cq);
      const matchPostcode =
        !pq || loc.postcode.toLowerCase().includes(pq);
      return matchCity && matchPostcode;
    });
  }, [initialLocations, cityQuery, postcodeQuery]);

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 py-12 md:py-14 space-y-10">
      {/* Demo Notice */}
      <div className="p-4 border-y border-espresso/20 bg-sand/60 text-xs text-espresso-ink">
        <strong>Demo Storefront Notice:</strong> All addresses, phone numbers,
        and hours below are sample demo locations for local development.
      </div>

      {/* City & Postcode Search */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-8 border-b border-espresso/15 items-center">
        <div className="relative">
          <Search
            className="w-4 h-4 text-coffee absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={cityQuery}
            onChange={(e) => setCityQuery(e.target.value)}
            placeholder="Filter by city or neighborhood..."
            aria-label="Search locations by city"
            className="w-full pl-10 pr-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
          />
        </div>
        <div>
          <input
            type="text"
            value={postcodeQuery}
            onChange={(e) => setPostcodeQuery(e.target.value)}
            placeholder="Filter by postcode..."
            aria-label="Search locations by postcode"
            className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
          />
        </div>
        <div className="flex items-center justify-between sm:justify-end">
          <span
            aria-live="polite"
            className="text-xs uppercase tracking-[0.2em] text-coffee tabular-nums"
          >
            Showing {filtered.length} of {initialLocations.length} Bars
          </span>
        </div>
      </div>

      {/* Locations Editorial List */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center border border-espresso/15 bg-cream-soft px-6">
          <h2 className="font-editorial text-3xl text-espresso mb-2">
            No matching bars found
          </h2>
          <button
            type="button"
            onClick={() => {
              setCityQuery("");
              setPostcodeQuery("");
            }}
            className="mt-4 px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold"
          >
            Show All Locations
          </button>
        </div>
      ) : (
        <div className="divide-y divide-espresso/15 border-b border-espresso/15">
          {filtered.map((loc) => (
            <article
              key={loc._id}
              className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              <Link
                href={`/locations/${loc.slug}`}
                className="lg:col-span-5 relative aspect-[16/10] bg-sand/60 overflow-hidden border border-espresso/15 group"
              >
                <Image
                  src={loc.image}
                  alt={loc.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
                />
                <span className="absolute top-3 left-3 bg-espresso text-cream text-[9px] uppercase tracking-[0.22em] px-2.5 py-1">
                  Demo Location
                </span>
              </Link>

              <div className="lg:col-span-7 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <Link href={`/locations/${loc.slug}`}>
                      <h2 className="font-editorial text-3xl sm:text-4xl text-espresso hover:text-coffee transition-colors">
                        {loc.name}
                      </h2>
                    </Link>
                    <span className="text-xs uppercase tracking-[0.18em] text-coffee shrink-0">
                      {loc.city} · {loc.postcode}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-espresso-ink/80 leading-relaxed max-w-2xl">
                    {loc.description}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-espresso-ink/80 pt-2">
                    <p className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-coffee shrink-0" />
                      <span>{loc.address}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-coffee shrink-0" />
                      <span>{loc.phone}</span>
                    </p>
                    <p className="flex items-center gap-2 sm:col-span-2">
                      <Clock className="w-3.5 h-3.5 text-coffee shrink-0" />
                      <span>
                        Mon–Fri: {loc.openingHours.weekdays} · Sat:{" "}
                        {loc.openingHours.saturday}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {loc.services.map((srv) => (
                      <span
                        key={srv}
                        className="px-2.5 py-1 border border-espresso/15 text-[10px] uppercase tracking-[0.14em] text-espresso"
                      >
                        {srv}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-espresso/12 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/locations/${loc.slug}`}
                      className="px-5 py-2.5 bg-espresso text-cream text-[11px] uppercase tracking-[0.18em] font-semibold hover:bg-coffee transition-colors inline-flex items-center gap-2"
                    >
                      <span>Store Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href={`/reservations?location=${loc._id}`}
                      className="px-5 py-2.5 border border-espresso/30 text-[11px] uppercase tracking-[0.18em] font-medium hover:border-espresso transition-colors"
                    >
                      Reserve Table
                    </Link>
                  </div>

                  <a
                    href={loc.directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-coffee hover:text-espresso underline underline-offset-4"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Directions</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
