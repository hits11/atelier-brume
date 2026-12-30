import React from "react";
import type { Metadata } from "next";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Atelier Brume local development privacy policy.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Legal Documentation"
        title="Privacy Policy"
        subtitle="How Atelier Brume handles member accounts, reservations, and pickup order records in this local environment."
      />
      <div className="max-w-3xl mx-auto px-6 py-16 space-y-6 text-sm md:text-base text-espresso-ink/80 leading-relaxed">
        <p>
          <strong>1. Local Environment Scope:</strong> This Atelier Brume web
          application operates strictly on your local computer (localhost:3000)
          connected to your local MongoDB Community Server instance. No
          personal information is transmitted to external cloud servers or third-party payment processors.
        </p>
        <p>
          <strong>2. Account &amp; Password Protection:</strong> Member passwords
          are hashed using bcrypt prior to storage in MongoDB. Session cookies
          are signed HTTP-only tokens used solely to maintain authenticated
          sessions.
        </p>
        <p>
          <strong>3. Order &amp; Reservation Records:</strong> Information
          provided during checkout or table reservation is stored locally in the{" "}
          <code>coffee_shop</code> database to power order history, loyalty
          point tracking, and admin dashboard demonstrations.
        </p>
      </div>
    </div>
  );
}
