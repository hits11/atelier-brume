"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  ShoppingBag,
  Tag,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";
import { formatCurrency } from "@/lib/utils";

export default function CartPage() {
  const {
    items,
    subtotal,
    estimatedTax,
    estimatedTotal,
    discountCode,
    setDiscountCode,
    discountAmount,
    setDiscountAmount,
    updateQuantity,
    removeFromCart,
    updateItemCustomisation,
  } = useCart();

  const [promoInput, setPromoInput] = useState(discountCode);
  const [promoMsg, setPromoMsg] = useState("");
  const [promoErr, setPromoErr] = useState("");
  const [validatingPromo, setValidatingPromo] = useState(false);

  async function handleApplyPromo(e: React.FormEvent) {
    e.preventDefault();
    setPromoMsg("");
    setPromoErr("");
    if (!promoInput.trim()) return;
    setValidatingPromo(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: promoInput.trim(),
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            size: i.size,
            temperature: i.temperature,
            milk: i.milk,
            extraShots: i.extraShots,
            toppings: i.toppings,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPromoErr(data.error || "Invalid promo code");
        setDiscountCode("");
        setDiscountAmount(0);
        return;
      }
      setDiscountCode(data.code);
      setDiscountAmount(data.discountAmount);
      setPromoMsg(
        `Code ${data.code} applied (-${formatCurrency(data.discountAmount)})`
      );
    } catch {
      setPromoErr("Could not validate promo code.");
    } finally {
      setValidatingPromo(false);
    }
  }

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Atelier Bag"
        title="Shopping Bag"
        subtitle="Review your pours, refine customisations, and proceed to express pickup checkout."
      />

      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 py-12 md:py-16">
        {items.length === 0 ? (
          <div className="py-20 text-center border border-espresso/15 bg-cream-soft max-w-2xl mx-auto px-6">
            <ShoppingBag
              className="w-11 h-11 text-coffee/50 mx-auto mb-4"
              strokeWidth={1.25}
            />
            <h2 className="font-editorial text-3xl sm:text-4xl text-espresso mb-3">
              Your shopping bag is empty
            </h2>
            <p className="text-sm text-espresso-ink/75 mb-8 max-w-md mx-auto">
              Explore single-origin espressos, ceremonial matcha, and freshly
              baked pastries.
            </p>
            <Link
              href="/menu"
              className="inline-flex items-center gap-3 px-8 py-4 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-coffee transition-colors"
            >
              <span>Browse Menu</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Cart Items List (Hairline Editorial Rows) */}
            <div className="lg:col-span-8">
              <div className="border-t border-espresso/15 divide-y divide-espresso/15">
                {items.map((item, idx) => (
                  <div
                    key={item.cartKey}
                    className="py-7 flex flex-col sm:flex-row gap-6"
                  >
                    <Link
                      href={`/menu/${item.slug}`}
                      className="relative w-full sm:w-28 h-48 sm:h-36 shrink-0 bg-sand/60 overflow-hidden border border-espresso/12"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 120px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex-1 space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link
                            href={`/menu/${item.slug}`}
                            className="font-editorial text-2xl sm:text-3xl text-espresso hover:text-coffee transition-colors"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-coffee mt-1 tabular-nums">
                            Unit price: {formatCurrency(item.unitPrice)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartKey)}
                          aria-label={`Remove ${item.name}`}
                          className="text-espresso/55 hover:text-espresso p-1.5 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Inline Customisation Editors */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {item.availableSizes &&
                          item.availableSizes.length > 0 && (
                            <div>
                              <label
                                htmlFor={`cart-size-${idx}`}
                                className="text-[10px] uppercase tracking-[0.18em] text-coffee block mb-1"
                              >
                                Size
                              </label>
                              <select
                                id={`cart-size-${idx}`}
                                value={item.size}
                                onChange={(e) =>
                                  updateItemCustomisation(item.cartKey, {
                                    size: e.target.value,
                                  })
                                }
                                className="w-full px-3 py-2 bg-cream-soft border border-espresso/20 text-xs focus:outline-none focus:border-espresso"
                              >
                                {item.availableSizes.map((s) => (
                                  <option key={s.name} value={s.name}>
                                    {s.name} ({s.volume})
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}

                        {item.availableTemperatures &&
                          item.availableTemperatures.length > 0 && (
                            <div>
                              <label
                                htmlFor={`cart-temp-${idx}`}
                                className="text-[10px] uppercase tracking-[0.18em] text-coffee block mb-1"
                              >
                                Preparation
                              </label>
                              <select
                                id={`cart-temp-${idx}`}
                                value={item.temperature}
                                onChange={(e) =>
                                  updateItemCustomisation(item.cartKey, {
                                    temperature: e.target.value as
                                      | "Hot"
                                      | "Iced",
                                  })
                                }
                                className="w-full px-3 py-2 bg-cream-soft border border-espresso/20 text-xs focus:outline-none focus:border-espresso"
                              >
                                {item.availableTemperatures.map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}

                        {item.availableMilks &&
                          item.availableMilks.length > 0 && (
                            <div>
                              <label
                                htmlFor={`cart-milk-${idx}`}
                                className="text-[10px] uppercase tracking-[0.18em] text-coffee block mb-1"
                              >
                                Milk
                              </label>
                              <select
                                id={`cart-milk-${idx}`}
                                value={item.milk}
                                onChange={(e) =>
                                  updateItemCustomisation(item.cartKey, {
                                    milk: e.target.value,
                                  })
                                }
                                className="w-full px-3 py-2 bg-cream-soft border border-espresso/20 text-xs focus:outline-none focus:border-espresso"
                              >
                                {item.availableMilks.map((m) => (
                                  <option key={m.name} value={m.name}>
                                    {m.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                      </div>

                      {item.toppings.length > 0 && (
                        <p className="text-xs text-espresso-ink/75">
                          Finishes: {item.toppings.join(", ")}
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-2">
                        <div className="inline-flex items-center border border-espresso/20 bg-cream-soft">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.cartKey, item.quantity - 1)
                            }
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="px-3 py-2 hover:bg-sand/60 transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-4 text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.cartKey, item.quantity + 1)
                            }
                            aria-label={`Increase quantity of ${item.name}`}
                            className="px-3 py-2 hover:bg-sand/60 transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-editorial text-2xl text-espresso tabular-nums">
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-espresso/15">
                <Link
                  href="/menu"
                  className="text-xs uppercase tracking-[0.2em] text-coffee hover:text-espresso border-b border-coffee pb-1 transition-colors"
                >
                  &larr; Continue Shopping
                </Link>
              </div>
            </div>

            {/* Order Summary Column */}
            <div className="lg:col-span-4">
              <div className="p-7 sm:p-8 border border-espresso/15 bg-cream-soft space-y-6 lg:sticky lg:top-28">
                <h2 className="font-editorial text-3xl text-espresso">
                  Order Summary
                </h2>

                {/* Promo Code Form */}
                <form onSubmit={handleApplyPromo} className="space-y-2">
                  <label
                    htmlFor="promo-code-input"
                    className="text-[10px] uppercase tracking-[0.22em] text-coffee flex items-center gap-1.5"
                  >
                    <Tag className="w-3 h-3" aria-hidden="true" />
                    <span>Privilege / Promo Code</span>
                  </label>
                  <div className="flex border border-espresso/20 bg-cream">
                    <input
                      id="promo-code-input"
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Try BRUME10 or RITUAL5"
                      className="flex-1 px-3.5 py-2.5 bg-transparent text-xs uppercase tracking-wider text-espresso placeholder:text-espresso-ink/45 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={validatingPromo}
                      className="px-4 bg-espresso text-cream text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-coffee transition-colors disabled:opacity-50"
                    >
                      {validatingPromo ? "..." : "Apply"}
                    </button>
                  </div>
                  {promoMsg && (
                    <p
                      role="status"
                      className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-2"
                    >
                      {promoMsg}
                    </p>
                  )}
                  {promoErr && (
                    <p
                      role="alert"
                      className="text-xs text-red-900 bg-red-50 border border-red-200 px-3 py-2"
                    >
                      {promoErr}
                    </p>
                  )}
                </form>

                <div className="space-y-3 text-sm pt-2 border-t border-espresso/12">
                  <div className="flex justify-between text-espresso-ink/80">
                    <span>Subtotal</span>
                    <span className="tabular-nums">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-900">
                      <span>Discount ({discountCode})</span>
                      <span className="tabular-nums">
                        -{formatCurrency(discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-espresso-ink/80">
                    <span>Estimated Tax (8.875%)</span>
                    <span className="tabular-nums">
                      {formatCurrency(estimatedTax)}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-base pt-3 border-t border-espresso/15">
                    <span>Total</span>
                    <span className="tabular-nums">
                      {formatCurrency(estimatedTotal)}
                    </span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="w-full py-4 bg-espresso text-cream text-xs uppercase tracking-[0.22em] font-semibold hover:bg-coffee transition-colors flex items-center justify-center gap-2.5"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
