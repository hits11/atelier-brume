import React from "react";
import type { Metadata } from "next";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Atelier Brume terms of service for local ordering and reservations.",
};

export default function TermsPage() {
  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Legal Documentation"
        title="Terms & Conditions"
        subtitle="Guidelines governing pickup orders, loyalty privileges, and table reservations."
      />
      <div className="max-w-3xl mx-auto px-6 py-16 space-y-6 text-sm md:text-base text-espresso-ink/80 leading-relaxed">
        <p>
          <strong>1. Demonstration &amp; Local Use:</strong> Atelier Brume is an
          original specialty coffee digital product running locally for
          development and demonstration. All store locations, pricing, and
          mock payment authorizations are simulated.
        </p>
        <p>
          <strong>2. Server-Verified Pricing:</strong> All menu item prices,
          size/milk adjustments, promotional discounts, and taxes are calculated
          and verified exclusively by our server prior to order confirmation.
        </p>
        <p>
          <strong>3. Loyalty Program:</strong> Points are awarded per completed
          or confirmed order when signed in and may be redeemed for single-use
          discount codes subject to admin configuration.
        </p>
      </div>
    </div>
  );
}
