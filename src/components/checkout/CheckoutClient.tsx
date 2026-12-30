"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ShieldCheck,
  CreditCard,
  Smartphone,
  Store,
  Lock,
  ArrowRight,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { LocationDTO } from "@/types";
import { formatCurrency, cn } from "@/lib/utils";

const checkoutFormSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(7, "Phone number is required"),
  pickupLocationId: z.string().min(1, "Please select a pickup location"),
  pickupDate: z.string().min(1, "Select a pickup date"),
  pickupTime: z.string().min(1, "Select a pickup time"),
  paymentMethod: z.enum(["mock_card", "mock_apple_pay", "pay_at_counter"]),
  notes: z.string().max(400).optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

const PICKUP_TIMES = [
  "ASAP (15–20 mins)",
  "08:30 AM",
  "09:00 AM",
  "09:30 AM",
  "10:00 AM",
  "11:00 AM",
  "12:30 PM",
  "02:00 PM",
  "03:30 PM",
  "05:00 PM",
];

export function CheckoutClient({ locations }: { locations: LocationDTO[] }) {
  const router = useRouter();
  const { user } = useAuth();
  const {
    items,
    subtotal,
    discountCode,
    discountAmount,
    estimatedTax,
    estimatedTotal,
    clearCart,
  } = useCart();

  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const todayStr = new Date().toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      pickupLocationId: locations[0]?._id || "",
      pickupDate: todayStr,
      pickupTime: "ASAP (15–20 mins)",
      paymentMethod: "mock_card",
      notes: "",
    },
  });

  useEffect(() => {
    if (user) {
      setValue("fullName", user.name);
      setValue("email", user.email);
      if (user.phone) setValue("phone", user.phone);
    }
  }, [user, setValue]);

  const paymentMethod = watch("paymentMethod");

  async function onSubmit(values: CheckoutFormValues) {
    if (items.length === 0) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerInfo: {
            fullName: values.fullName,
            email: values.email,
            phone: values.phone,
          },
          pickupLocationId: values.pickupLocationId,
          pickupDate: values.pickupDate,
          pickupTime: values.pickupTime,
          paymentMethod: values.paymentMethod,
          discountCode: discountCode || undefined,
          notes: values.notes || undefined,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            size: i.size,
            temperature: i.temperature,
            milk: i.milk,
            extraShots: i.extraShots,
            toppings: i.toppings,
            notes: i.notes,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Could not complete order.");
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(`/order-confirmation/${data.orderNumber}`);
    } catch {
      setSubmitError("Connection error during checkout.");
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center border border-espresso/15 bg-cream-soft my-12">
        <h2 className="font-editorial text-3xl sm:text-4xl text-espresso mb-3">
          Your bag is empty
        </h2>
        <p className="text-sm text-espresso-ink/75 mb-8">
          Please add beverages or pastries before proceeding to checkout.
        </p>
        <Link
          href="/menu"
          className="inline-flex items-center gap-2 px-8 py-4 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-coffee transition-colors"
        >
          <span>Browse Menu</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12"
    >
      {/* Left Architectural Form Sections */}
      <div className="lg:col-span-7 space-y-12">
        {/* 01. Customer Information */}
        <section className="pt-6 border-t border-espresso/20 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial text-3xl text-espresso">
              01 · Guest Information
            </h2>
            {!user && (
              <Link
                href="/login"
                className="text-xs uppercase tracking-[0.16em] text-coffee underline underline-offset-4 hover:text-espresso"
              >
                Sign in for Loyalty Points
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="checkout-fullName"
                className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
              >
                Full Name
              </label>
              <input
                id="checkout-fullName"
                {...register("fullName")}
                placeholder="Claire Moreau"
                className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
              />
              {errors.fullName && (
                <p role="alert" className="text-xs text-red-800 mt-1">
                  {errors.fullName.message}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="checkout-email"
                className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
              >
                Email Address
              </label>
              <input
                id="checkout-email"
                type="email"
                {...register("email")}
                placeholder="claire@example.com"
                className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
              />
              {errors.email && (
                <p role="alert" className="text-xs text-red-800 mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="checkout-phone"
                className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
              >
                Phone Number
              </label>
              <input
                id="checkout-phone"
                type="tel"
                {...register("phone")}
                placeholder="+1 (212) 555-0199"
                className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
              />
              {errors.phone && (
                <p role="alert" className="text-xs text-red-800 mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* 02. Store Pickup Options */}
        <section className="pt-6 border-t border-espresso/20 space-y-5">
          <h2 className="font-editorial text-3xl text-espresso">
            02 · Pickup Atelier &amp; Window
          </h2>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="checkout-location"
                className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
              >
                Pickup Atelier (Demo Storefronts)
              </label>
              <select
                id="checkout-location"
                {...register("pickupLocationId")}
                className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
              >
                {locations.map((loc) => (
                  <option key={loc._id} value={loc._id}>
                    {loc.name} — {loc.address}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="checkout-date"
                  className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
                >
                  Pickup Date
                </label>
                <input
                  id="checkout-date"
                  type="date"
                  min={todayStr}
                  {...register("pickupDate")}
                  className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
                />
              </div>
              <div>
                <label
                  htmlFor="checkout-time"
                  className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
                >
                  Pickup Window
                </label>
                <select
                  id="checkout-time"
                  {...register("pickupTime")}
                  className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
                >
                  {PICKUP_TIMES.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="checkout-notes"
                className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
              >
                Order Notes (Optional)
              </label>
              <textarea
                id="checkout-notes"
                rows={2}
                {...register("notes")}
                placeholder="Include cup sleeves, extra napkins, etc."
                className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
              />
            </div>
          </div>
        </section>

        {/* 03. Local Development Mock Payment Gateway */}
        <section className="pt-6 border-t border-espresso/20 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial text-3xl text-espresso">
              03 · Payment Method
            </h2>
            <span className="text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 bg-sand text-espresso">
              Localhost Mock Gateway
            </span>
          </div>

          <p className="text-xs text-espresso-ink/75 flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-coffee shrink-0" />
            <span>
              Local development simulation only. No real card or financial
              transaction is processed.
            </span>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: "mock_card", label: "Mock Card", icon: CreditCard },
              { id: "mock_apple_pay", label: "Mock Apple Pay", icon: Smartphone },
              { id: "pay_at_counter", label: "Pay at Bar", icon: Store },
            ].map((opt) => {
              const Icon = opt.icon;
              const selected = paymentMethod === opt.id;
              return (
                <label
                  key={opt.id}
                  className={cn(
                    "cursor-pointer p-4 border flex flex-col gap-2 transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-caramel",
                    selected
                      ? "border-espresso bg-espresso text-cream"
                      : "border-espresso/20 bg-cream-soft text-espresso hover:border-espresso"
                  )}
                >
                  <input
                    type="radio"
                    value={opt.id}
                    {...register("paymentMethod")}
                    className="sr-only"
                  />
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span className="text-xs uppercase tracking-[0.16em] font-semibold">
                    {opt.label}
                  </span>
                </label>
              );
            })}
          </div>

          {paymentMethod === "mock_card" && (
            <div className="p-4 bg-cream-soft border border-espresso/15 text-xs text-espresso-ink/80 space-y-1.5">
              <p className="font-semibold uppercase tracking-[0.15em] text-coffee">
                Simulated Test Card Authorized
              </p>
              <p>Test Card: •••• •••• •••• 4242 · Exp 12/29 · CVC 888</p>
            </div>
          )}
        </section>
      </div>

      {/* Right Order Summary */}
      <div className="lg:col-span-5">
        <div className="p-7 sm:p-8 border border-espresso/15 bg-cream-soft space-y-6 lg:sticky lg:top-28">
          <h2 className="font-editorial text-3xl text-espresso">
            Order Summary
          </h2>

          <div className="space-y-4 max-h-80 overflow-y-auto pr-1 divide-y divide-espresso/10">
            {items.map((item) => (
              <div
                key={item.cartKey}
                className="flex justify-between gap-4 text-sm pt-3 first:pt-0"
              >
                <div>
                  <p className="font-medium text-espresso">
                    {item.quantity}x {item.name}
                  </p>
                  <p className="text-xs text-coffee">
                    {item.size} · {item.temperature} · {item.milk}
                  </p>
                </div>
                <span className="tabular-nums font-medium">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 text-sm pt-4 border-t border-espresso/15">
            <div className="flex justify-between text-espresso-ink/80">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatCurrency(subtotal)}</span>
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
              <span>Taxes</span>
              <span className="tabular-nums">
                {formatCurrency(estimatedTax)}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-lg pt-3 border-t border-espresso/15">
              <span>Total (Server Verified)</span>
              <span className="tabular-nums">
                {formatCurrency(estimatedTotal)}
              </span>
            </div>
          </div>

          {user && (
            <div className="p-3.5 bg-sand/70 text-xs text-espresso flex items-center gap-2">
              <ShieldCheck
                className="w-4 h-4 text-coffee shrink-0"
                aria-hidden="true"
              />
              <span>
                You will earn approx.{" "}
                <strong>{Math.round(estimatedTotal * 10)}</strong> Atelier
                Loyalty Points with this order.
              </span>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="p-3.5 bg-red-50 border border-red-300 text-xs text-red-900"
            >
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-espresso text-cream text-xs uppercase tracking-[0.22em] font-semibold hover:bg-coffee transition-colors disabled:opacity-50"
          >
            {submitting
              ? "Confirming with Atelier..."
              : `Place Pickup Order — ${formatCurrency(estimatedTotal)}`}
          </button>
        </div>
      </div>
    </form>
  );
}
