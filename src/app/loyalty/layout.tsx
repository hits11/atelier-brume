import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Loyalty & Rewards",
  description:
    "Earn points on every pickup order and redeem single-use privileges at Atelier Brume.",
  alternates: { canonical: "/loyalty" },
};

export default function LoyaltyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
