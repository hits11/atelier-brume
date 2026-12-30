"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, MapPin } from "lucide-react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "footer" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Unable to subscribe.");
        return;
      }
      setStatus("success");
      setMessage(data.message || "Subscribed to the Atelier dispatch.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Connection issue. Please try again.");
    }
  }

  return (
    <footer className="bg-espresso text-cream border-t border-cream/15">
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 pt-16 md:pt-20 pb-24 md:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-cream/15">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <span className="font-editorial text-3xl tracking-[0.06em] uppercase block">
                Atelier Brume
              </span>
              <span className="text-[10px] uppercase tracking-[0.3em] text-caramel-light mt-1.5 block">
                Specialty Roastery &amp; Slow Bar
              </span>
            </div>
            <p className="text-sm text-cream/80 leading-relaxed max-w-sm">
              Small-batch drum roasting, single-origin pours, and quiet slow-bar
              hospitality.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <Link
                href="/journal"
                aria-label="Atelier Journal"
                className="w-10 h-10 border border-cream/25 flex items-center justify-center hover:border-caramel hover:text-caramel-light transition-colors"
              >
                <BookOpen className="w-4 h-4" strokeWidth={1.5} />
              </Link>
              <Link
                href="/locations"
                aria-label="Store Locator"
                className="w-10 h-10 border border-cream/25 flex items-center justify-center hover:border-caramel hover:text-caramel-light transition-colors"
              >
                <MapPin className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.24em] text-caramel-light font-medium">
              Roastery
            </h3>
            <ul className="space-y-2.5 text-sm text-cream/85">
              <li><Link href="/our-story" className="hover:text-white transition-colors">Our Story</Link></li>
              <li><Link href="/our-coffee" className="hover:text-white transition-colors">Our Coffee</Link></li>
              <li><Link href="/coffee-origins" className="hover:text-white transition-colors">Coffee Origins</Link></li>
              <li><Link href="/our-process" className="hover:text-white transition-colors">Our Process</Link></li>
              <li><Link href="/journal" className="hover:text-white transition-colors">The Journal</Link></li>
            </ul>
          </div>

          {/* Hospitality */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.24em] text-caramel-light font-medium">
              Hospitality
            </h3>
            <ul className="space-y-2.5 text-sm text-cream/85">
              <li><Link href="/menu" className="hover:text-white transition-colors">Coffee Menu</Link></li>
              <li><Link href="/order" className="hover:text-white transition-colors">Order Ahead</Link></li>
              <li><Link href="/locations" className="hover:text-white transition-colors">Locations</Link></li>
              <li><Link href="/reservations" className="hover:text-white transition-colors">Reservations</Link></li>
              <li><Link href="/loyalty" className="hover:text-white transition-colors">Loyalty Rewards</Link></li>
            </ul>
          </div>

          {/* Dispatch & Contact */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.24em] text-caramel-light font-medium">
              Seasonal Dispatch
            </h3>
            <p className="text-xs text-cream/75 leading-relaxed">
              Seasonal roast notes and cupping schedules.
            </p>
            <form onSubmit={handleSubscribe} className="flex border border-cream/30">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                aria-label="Email address for newsletter"
                className="flex-1 bg-transparent px-4 py-3 text-sm text-cream placeholder:text-cream/55 focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                aria-label="Subscribe"
                className="px-4 bg-caramel text-espresso font-semibold hover:bg-caramel-light transition-colors flex items-center justify-center disabled:opacity-60"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            <div aria-live="polite" className="min-h-[1rem]">
              {message && (
                <p
                  className={`text-xs ${
                    status === "error" ? "text-red-300" : "text-caramel-light"
                  }`}
                >
                  {message}
                </p>
              )}
            </div>

            <div className="pt-1 text-xs text-cream/75 space-y-1">
              <p>Mon – Fri: 7:00 AM – 7:00 PM · Sat – Sun: 8:00 AM – 8:00 PM</p>
              <p>concierge@atelierbrume.local · +1 (212) 555-0194</p>
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-cream/75">
          <p>
            &copy; {new Date().getFullYear()} Atelier Brume Coffee Co. (Local Demo Environment).
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/faq" className="hover:text-white transition-colors">FAQ</Link>
            <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link href="/shipping-refund-policy" className="hover:text-white transition-colors">Shipping &amp; Refunds</Link>
            <Link href="/admin/login" className="hover:text-caramel-light transition-colors">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
