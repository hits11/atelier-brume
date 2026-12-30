"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

export default function AdminSettingsPage() {
  const [brandName, setBrandName] = useState("ATELIER BRUME");
  const [heroHeadline, setHeroHeadline] = useState("");
  const [heroSubheadline, setHeroSubheadline] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [taxRate, setTaxRate] = useState("0.08875");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setBrandName(d.settings.brandName || "ATELIER BRUME");
          setHeroHeadline(d.settings.heroHeadline || "");
          setHeroSubheadline(d.settings.heroSubheadline || "");
          setContactEmail(d.settings.contactEmail || "");
          setContactPhone(d.settings.contactPhone || "");
          setTaxRate(String(d.settings.taxRate ?? 0.08875));
        }
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved("");
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brandName,
        heroHeadline,
        heroSubheadline,
        contactEmail,
        contactPhone,
        taxRate: Number(taxRate),
      }),
    });
    if (res.ok) setSaved("Website settings updated.");
  }

  return (
    <AdminShell
      title="Website Settings"
      subtitle="Configure brand typography copy, contact channels, and server-side tax rates."
    >
      <form
        onSubmit={handleSave}
        className="max-w-2xl p-8 border border-espresso/12 bg-cream-soft space-y-5"
      >
        <div>
          <label className="text-[10px] uppercase tracking-[0.2em] text-coffee block mb-1.5">
            Brand Name
          </label>
          <input
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            className="w-full px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
          />
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-[0.2em] text-coffee block mb-1.5">
            Homepage Hero Headline (Use newline for split)
          </label>
          <textarea
            rows={2}
            value={heroHeadline}
            onChange={(e) => setHeroHeadline(e.target.value)}
            className="w-full px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
          />
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-[0.2em] text-coffee block mb-1.5">
            Homepage Subheadline
          </label>
          <textarea
            rows={2}
            value={heroSubheadline}
            onChange={(e) => setHeroSubheadline(e.target.value)}
            className="w-full px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-[10px] uppercase tracking-[0.2em] text-coffee block mb-1.5">
              Contact Email
            </label>
            <input
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="w-full px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-[0.2em] text-coffee block mb-1.5">
              Contact Phone
            </label>
            <input
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-[0.2em] text-coffee block mb-1.5">
              Tax Rate (Decimal)
            </label>
            <input
              type="number"
              step="0.0001"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              className="w-full px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-8 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.2em]"
        >
          Save Settings
        </button>
        {saved && <p className="text-xs text-emerald-800">{saved}</p>}
      </form>
    </AdminShell>
  );
}
