import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, MapPin, Clock, Sparkles, ArrowRight } from "lucide-react";
import { connectDB } from "@/db/mongoose";
import Order from "@/models/Order";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  await connectDB();

  const order = await Order.findOne({
    orderNumber: orderNumber.toUpperCase(),
  }).lean();

  if (!order) notFound();

  return (
    <div className="bg-cream min-h-screen pt-28 md:pt-32 pb-24">
      <div className="max-w-3xl mx-auto px-5 sm:px-6">
        <div className="p-7 sm:p-10 md:p-12 border border-espresso/15 bg-cream-soft space-y-8">
          <div className="flex flex-col items-center text-center border-b border-espresso/15 pb-8">
            <CheckCircle2
              className="w-11 h-11 text-coffee mb-4"
              strokeWidth={1.3}
              aria-hidden="true"
            />
            <p className="text-[11px] uppercase tracking-[0.26em] text-coffee mb-2">
              Order {order.orderStatus}
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl text-espresso tracking-[-0.025em]">
              Thank You, {order.customerInfo.fullName}
            </h1>
            <p className="text-sm text-espresso-ink/75 mt-3">
              Order Reference:{" "}
              <strong className="font-mono text-espresso">
                {order.orderNumber}
              </strong>
            </p>
          </div>

          {/* Pickup Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-cream p-6 border border-espresso/12">
            <div className="flex items-start gap-3">
              <MapPin
                className="w-4 h-4 text-coffee mt-1 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-coffee">
                  Pickup Atelier
                </p>
                <p className="text-sm font-medium text-espresso mt-1">
                  {order.pickupLocationName}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock
                className="w-4 h-4 text-coffee mt-1 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-coffee">
                  Pickup Schedule
                </p>
                <p className="text-sm font-medium text-espresso mt-1">
                  {order.pickupDate} · {order.pickupTime}
                </p>
              </div>
            </div>
          </div>

          {/* Itemized Summary */}
          <div className="space-y-4">
            <h2 className="font-editorial text-2xl text-espresso">
              Your Selection
            </h2>
            <div className="divide-y divide-espresso/12 border-y border-espresso/15">
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="py-4 flex justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-medium text-espresso">
                      {item.quantity}x {item.name}
                    </p>
                    <p className="text-xs text-coffee mt-0.5">
                      {item.size} · {item.temperature} · {item.milk}
                      {item.extraShots > 0
                        ? ` · +${item.extraShots} Extra Shot(s)`
                        : ""}
                    </p>
                  </div>
                  <span className="tabular-nums font-medium">
                    {formatCurrency(item.itemTotal)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-espresso-ink/80">
              <span>Subtotal</span>
              <span className="tabular-nums">
                {formatCurrency(order.subtotal)}
              </span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-900">
                <span>Discount ({order.discountCode})</span>
                <span className="tabular-nums">
                  -{formatCurrency(order.discountAmount)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-espresso-ink/80">
              <span>Taxes</span>
              <span className="tabular-nums">
                {formatCurrency(order.taxAmount)}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-lg pt-3 border-t border-espresso/15">
              <span>Total Paid ({order.paymentStatus})</span>
              <span className="tabular-nums">
                {formatCurrency(order.finalTotal)}
              </span>
            </div>
            <p className="text-[11px] text-coffee pt-1">
              Mock Payment Ref: {order.paymentReference}
            </p>
          </div>

          {order.loyaltyPointsEarned > 0 && (
            <div className="p-4 bg-sand/70 flex items-center gap-3 text-xs text-espresso">
              <Sparkles
                className="w-4 h-4 text-coffee shrink-0"
                aria-hidden="true"
              />
              <span>
                You earned <strong>{order.loyaltyPointsEarned}</strong> Atelier
                Loyalty Points on this order.
              </span>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-4">
            <Link
              href="/account/orders"
              className="px-7 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-coffee transition-colors inline-flex items-center gap-2"
            >
              <span>Track Order History</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/menu"
              className="px-7 py-3.5 border border-espresso text-xs uppercase tracking-[0.2em] font-semibold hover:bg-sand/60 transition-colors"
            >
              Return to Menu
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
