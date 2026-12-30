"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, User, Menu, X, ArrowUpRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Menu", href: "/menu" },
  { label: "Story", href: "/our-story" },
  { label: "Locations", href: "/locations" },
  { label: "Journal", href: "/journal" },
];

export function Navbar() {
  const pathname = usePathname();
  const { totalItems, setIsDrawerOpen } = useCart();
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const atSageTop = isHome && !scrolled && !mobileOpen;

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 w-full z-50 transition-colors duration-300 border-b",
          atSageTop
            ? "bg-sage/90 backdrop-blur-md text-espresso-ink border-espresso/15"
            : "bg-cream/95 backdrop-blur-md text-espresso-ink border-espresso/15"
        )}
      >
        <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-6 md:px-10 h-16 md:h-20 flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] gap-4">
          {/* Primary Navigation (Desktop) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-7 justify-self-start"
          >
            {NAV_LINKS.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative whitespace-nowrap text-xs uppercase tracking-[0.18em] font-medium py-1 transition-opacity hover:opacity-70",
                    active &&
                      "after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1.5px] after:bg-espresso"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Wordmark */}
          <Link
            href="/"
            className="flex flex-col items-start lg:items-center justify-self-start lg:justify-self-center shrink-0 whitespace-nowrap"
          >
            <span className="font-editorial text-xl sm:text-2xl md:text-[26px] tracking-[0.06em] font-normal leading-none uppercase">
              Atelier Brume
            </span>
            <span className="text-[9px] uppercase tracking-[0.32em] mt-1 text-espresso-ink/75">
              Roastery &amp; Slow Bar
            </span>
          </Link>

          {/* Right Utility & One-Tap Actions */}
          <div className="flex items-center gap-2.5 sm:gap-4 justify-self-end shrink-0">
            <div className="hidden md:flex items-center gap-2">
              <Link
                href="/reservations"
                className="px-3.5 py-2 border border-espresso/30 text-espresso-ink text-[11px] uppercase tracking-[0.18em] font-medium hover:border-espresso hover:bg-espresso/5 transition-colors whitespace-nowrap"
              >
                Reserve
              </Link>
              <Link
                href="/order"
                className="px-4 py-2 bg-espresso text-cream text-[11px] uppercase tracking-[0.18em] font-semibold hover:bg-roasted transition-colors whitespace-nowrap"
              >
                Order
              </Link>
            </div>

            <Link
              href={user ? "/account" : "/login"}
              aria-label={user ? "Customer Account" : "Sign In"}
              className="p-2 hover:opacity-70 transition-opacity flex items-center gap-1.5 whitespace-nowrap"
            >
              <User className="w-[18px] h-[18px] shrink-0" strokeWidth={1.6} />
              {user && (
                <span className="hidden xl:inline text-[11px] uppercase tracking-[0.14em] font-medium">
                  {user.name.split(" ")[0]}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              aria-label={`Open shopping bag (${totalItems} items)`}
              className="relative p-1.5 hover:opacity-70 transition-opacity flex items-center gap-1.5 shrink-0"
            >
              <ShoppingBag
                className="w-[18px] h-[18px] shrink-0"
                strokeWidth={1.6}
              />
              <span className="text-[11px] font-semibold tabular-nums px-1.5 py-0.5 bg-espresso text-cream">
                {totalItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="lg:hidden p-2 shrink-0"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" strokeWidth={1.6} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.6} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <div
        aria-hidden={!mobileOpen}
        className={cn(
          "fixed inset-0 z-40 bg-espresso text-cream transition-opacity duration-300 lg:hidden flex flex-col justify-between pt-24 pb-24 px-7 overflow-y-auto",
          mobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        )}
      >
        <div className="space-y-4">
          <p className="text-[10px] uppercase tracking-[0.28em] text-caramel-light">
            Directory
          </p>
          <nav aria-label="Mobile Navigation" className="flex flex-col border-t border-cream/15">
            {[
              { label: "Home — The Roast", href: "/" },
              { label: "Coffee Menu", href: "/menu" },
              { label: "Order Ahead", href: "/order" },
              { label: "Reservations", href: "/reservations" },
              { label: "Our Story", href: "/our-story" },
              { label: "Our Process", href: "/our-process" },
              { label: "Coffee Origins", href: "/coffee-origins" },
              { label: "Locations", href: "/locations" },
              { label: "Journal", href: "/journal" },
              { label: "Loyalty", href: "/loyalty" },
              { label: "Contact", href: "/contact" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                tabIndex={mobileOpen ? 0 : -1}
                className="py-3 border-b border-cream/12 font-editorial text-2xl tracking-tight flex items-center justify-between hover:text-caramel-light transition-colors"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-4 h-4 opacity-60" />
              </Link>
            ))}
          </nav>
        </div>

        <div className="pt-6">
          <Link
            href={user ? "/account" : "/login"}
            tabIndex={mobileOpen ? 0 : -1}
            className="block w-full py-3.5 border border-cream/30 text-center text-xs uppercase tracking-[0.2em]"
          >
            {user ? `Account (${user.name})` : "Member Sign In"}
          </Link>
        </div>
      </div>
    </>
  );
}
