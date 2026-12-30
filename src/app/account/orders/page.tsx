"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";
import { formatCurrency } from "@/lib/utils";

interface OrderRecord {
  _id: string;
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  pickupLocationName: string;
  pickupDate: string;
  pickupTime: string;
  finalTotal: number;
  loyaltyPointsEarned: number;
  createdAt: string;
  items: Array<{
    name: string;
    quantity: number;
    size: string;
    temperature: string;
    milk: string;
    itemTotal: number;
  }>;
}

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.orders)) setOrders(d.orders);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Customer Account"
        title="Order History"
        subtitle="Track active pickup orders and review past selections."
      />

      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 py-12 md:py-14 space-y-6">
        <Link
          href="/account"
          className="inline-block text-xs uppercase tracking-[0.2em] text-coffee hover:text-espresso"
        >
          &larr; Back to Account
        </Link>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="h-36 bg-sand/60 border border-espresso/10" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 border border-espresso/15 bg-cream-soft text-center space-y-4">
            <h2 className="font-editorial text-3xl text-espresso">
              No pickup orders yet
            </h2>
            <Link
              href="/menu"
              className="inline-block px-7 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold"
            >
              Explore Menu
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-espresso/15 border-y border-espresso/15">
            {orders.map((order) => (
              <div key={order._id} className="py-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="font-mono text-sm font-semibold text-espresso">
                      {order.orderNumber}
                    </span>
                    <p className="text-xs text-coffee mt-1">
                      {order.pickupLocationName} · {order.pickupDate} at{" "}
                      {order.pickupTime}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-espresso text-cream text-[10px] uppercase tracking-[0.2em]">
                      {order.orderStatus}
                    </span>
                    <span className="font-editorial text-2xl text-espresso tabular-nums">
                      {formatCurrency(order.finalTotal)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 bg-cream-soft border border-espresso/12"
                    >
                      <p className="font-semibold text-espresso">
                        {item.quantity}x {item.name}
                      </p>
                      <p className="text-coffee mt-0.5">
                        {item.size} · {item.temperature} · {item.milk}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-1 text-xs text-coffee">
                  <span>
                    Ordered {new Date(order.createdAt).toLocaleDateString()} · +
                    {order.loyaltyPointsEarned} pts
                  </span>
                  <Link
                    href={`/order-confirmation/${order.orderNumber}`}
                    className="uppercase tracking-[0.18em] text-espresso font-semibold underline underline-offset-4"
                  >
                    View Receipt
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
