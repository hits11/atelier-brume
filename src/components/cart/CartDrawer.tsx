"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatCurrency, cn } from "@/lib/utils";

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    setIsDrawerOpen,
    subtotal,
    estimatedTax,
    estimatedTotal,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isDrawerOpen) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, setIsDrawerOpen]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[60] transition-opacity duration-300",
        isDrawerOpen
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      )}
      aria-hidden={!isDrawerOpen}
    >
      {/* Backdrop */}
      <div
        onClick={() => setIsDrawerOpen(false)}
        className="absolute inset-0 bg-espresso/60 backdrop-blur-xs"
      />

      {/* Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className={cn(
          "absolute top-0 right-0 h-full w-full max-w-md bg-cream text-espresso-ink border-l border-espresso/20 flex flex-col transition-transform duration-300 ease-out",
          isDrawerOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="px-6 py-5 border-b border-espresso/15 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-coffee">
              Atelier Bag
            </p>
            <h2
              id="cart-drawer-title"
              className="font-editorial text-2xl text-espresso mt-0.5"
            >
              Your Selection
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => setIsDrawerOpen(false)}
            aria-label="Close bag"
            className="p-2 hover:bg-sand/60 transition-colors"
          >
            <X className="w-5 h-5" strokeWidth={1.6} />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <ShoppingBag
                className="w-10 h-10 text-coffee/50 mb-4"
                strokeWidth={1.25}
              />
              <h3 className="font-editorial text-2xl text-espresso mb-2">
                Your bag is empty
              </h3>
              <p className="text-sm text-espresso-ink/75 max-w-xs mb-6 leading-relaxed">
                Select espresso, filter coffee, matcha, or morning bakery from
                our bar menu.
              </p>
              <Link
                href="/menu"
                onClick={() => setIsDrawerOpen(false)}
                className="px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-coffee transition-colors"
              >
                Explore Menu
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartKey}
                className="flex gap-4 pb-6 border-b border-espresso/12"
              >
                <div className="relative w-20 h-24 shrink-0 bg-sand/60 overflow-hidden border border-espresso/10">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/menu/${item.slug}`}
                      onClick={() => setIsDrawerOpen(false)}
                      className="font-editorial text-lg leading-snug hover:text-coffee transition-colors truncate"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartKey)}
                      aria-label={`Remove ${item.name}`}
                      className="text-espresso/50 hover:text-espresso transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>

                  <p className="text-xs text-coffee mt-1">
                    {item.size} · {item.temperature} · {item.milk}
                    {item.extraShots > 0
                      ? ` · +${item.extraShots} Shot${
                          item.extraShots > 1 ? "s" : ""
                        }`
                      : ""}
                  </p>
                  {item.toppings.length > 0 && (
                    <p className="text-[11px] text-espresso-ink/70 mt-0.5">
                      {item.toppings.join(", ")}
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-espresso/20 bg-cream-soft">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.cartKey, item.quantity - 1)
                        }
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="px-2.5 py-1.5 hover:bg-sand/60 transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-xs font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.cartKey, item.quantity + 1)
                        }
                        aria-label={`Increase quantity of ${item.name}`}
                        className="px-2.5 py-1.5 hover:bg-sand/60 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-medium tabular-nums">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary Footer */}
        {items.length > 0 && (
          <div className="p-6 border-t border-espresso/15 bg-cream-soft space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-espresso-ink/75">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-espresso-ink/75">
                <span>Estimated Tax</span>
                <span className="tabular-nums">
                  {formatCurrency(estimatedTax)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-2 border-t border-espresso/12">
                <span>Estimated Total</span>
                <span className="tabular-nums">
                  {formatCurrency(estimatedTotal)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <Link
                href="/cart"
                onClick={() => setIsDrawerOpen(false)}
                className="py-3.5 border border-espresso text-center text-xs uppercase tracking-[0.18em] font-semibold hover:bg-sand/60 transition-colors"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={() => setIsDrawerOpen(false)}
                className="py-3.5 bg-espresso text-cream text-center text-xs uppercase tracking-[0.18em] font-semibold hover:bg-coffee transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
