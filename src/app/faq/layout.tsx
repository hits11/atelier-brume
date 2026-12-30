import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about Atelier Brume express pickup ordering, milk options, loyalty rewards, and table reservations.",
  alternates: { canonical: "/faq" },
};

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return children;
}
