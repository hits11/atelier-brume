"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { useCart } from "@/context/CartContext";

export function PublicChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { totalItems, setIsDrawerOpen } = useCart();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return (
      <main id="main-content" className="min-h-screen">
        {children}
      </main>
    );
  }

  const hideMobileQuickBar =
    pathname?.startsWith("/checkout") ||
    pathname?.startsWith("/cart") ||
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/register");

  return (
    <>
      <Navbar />
      <CartDrawer />
      <main id="main-content" className="min-h-screen">
        {children}
      </main>
      <Footer />

      {/* Persistent One-Tap Order & Reserve Bar on Mobile */}
      {!hideMobileQuickBar && (
        <div
          role="region"
          aria-label="Quick actions"
          className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-espresso text-cream border-t border-cream/15 px-3 py-2.5 flex items-center gap-2"
        >
          <Link
            href="/order"
            className="flex-1 py-2.5 bg-cream text-espresso text-center text-[11px] uppercase tracking-[0.18em] font-semibold"
          >
            Order
          </Link>
          <Link
            href="/reservations"
            className="flex-1 py-2.5 border border-cream/40 text-cream text-center text-[11px] uppercase tracking-[0.18em] font-medium"
          >
            Reserve
          </Link>
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label={`Open bag with ${totalItems} items`}
            className="px-3.5 py-2.5 border border-caramel/60 text-cream inline-flex items-center gap-1.5 text-[11px] font-medium tabular-nums"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
            <span>{totalItems}</span>
          </button>
        </div>
      )}
    </>
  );
}
