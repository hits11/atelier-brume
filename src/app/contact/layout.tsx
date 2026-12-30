import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact the Atelier Brume hospitality desk for tastings, questions, or general inquiries.",
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
