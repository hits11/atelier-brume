"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";

const FAQS = [
  {
    q: "How does Atelier Brume express pickup work?",
    a: "Customise your drinks and pastries on the Menu or Order page, select your preferred demo location and pickup window at checkout, and collect your freshly prepared order at the pickup counter.",
  },
  {
    q: "Are the payment gateway and store addresses live?",
    a: "No. This application runs locally for development and demonstration. Payments use a safe local mock gateway (no real charges), and all locations are fictional sample storefronts.",
  },
  {
    q: "How do I earn and redeem Atelier Loyalty Points?",
    a: "Signed-in members earn points per dollar on pickup orders. Visit the Loyalty & Rewards page to redeem points for instant single-use promo codes usable in your Shopping Bag.",
  },
  {
    q: "Which milk alternatives do you offer?",
    a: "Every bar stocks Barista Oat, Organic Almond, and Macadamia milk alongside grass-fed organic whole dairy.",
  },
  {
    q: "Can I book a table for a single-origin tasting flight?",
    a: "Yes. Visit our Reservations page, choose your preferred location, date, and party size, and note tasting flights in your special requests.",
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Guest Guide"
        title="Frequently Asked Questions"
        subtitle="Details on pickup ordering, milk choices, loyalty privileges, and table reservations."
      />

      <div className="max-w-3xl mx-auto px-5 sm:px-6 py-14">
        <div className="border-y border-espresso/15 divide-y divide-espresso/15">
          {FAQS.map((item, idx) => {
            const open = openIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenIdx(open ? null : idx)}
                  className="w-full py-5 text-left flex items-center justify-between gap-4 hover:text-coffee transition-colors"
                >
                  <span className="font-editorial text-2xl text-espresso">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-coffee transition-transform shrink-0 ${
                      open ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {open && (
                  <div className="pb-6 text-sm text-espresso-ink/80 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
