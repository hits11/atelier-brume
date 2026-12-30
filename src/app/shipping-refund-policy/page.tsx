import React from "react";
import type { Metadata } from "next";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";

export const metadata: Metadata = {
  title: "Shipping & Refund Policy",
  description: "Pickup preparation standards and refund policy at Atelier Brume.",
};

export default function ShippingRefundPolicyPage() {
  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Hospitality Standards"
        title="Shipping & Refund Policy"
        subtitle="Our commitment to freshly prepared pickup pours and seamless guest care."
      />
      <div className="max-w-3xl mx-auto px-6 py-16 space-y-6 text-sm md:text-base text-espresso-ink/80 leading-relaxed">
        <p>
          <strong>1. Express In-Store Pickup:</strong> Crafted beverages and
          pastries are prepared fresh for your selected pickup window at our
          ateliers so espresso crema and pastry lamination remain at peak quality.
        </p>
        <p>
          <strong>2. Order Accuracy &amp; Remakes:</strong> If any pour or
          customisation does not meet your expectation, our bar team will
          gladly remake your beverage immediately upon pickup.
        </p>
        <p>
          <strong>3. Mock Cancellations &amp; Refunds:</strong> Orders may be
          marked Cancelled or Refunded directly by an administrator in the Admin
          Orders panel during local testing. No real financial charges are ever
          processed.
        </p>
      </div>
    </div>
  );
}
