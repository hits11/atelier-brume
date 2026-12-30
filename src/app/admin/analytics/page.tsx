"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatCurrency } from "@/lib/utils";

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<{
    metrics: {
      totalRevenue: number;
      totalOrders: number;
      totalCustomers: number;
      activeProducts: number;
    };
    revenueSeries: Array<{
      date: string;
      label: string;
      revenue: number;
      orders: number;
    }>;
    topProducts: Array<{ name: string; count: number; revenue: number }>;
  } | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData);
  }, []);

  const avgOrderValue =
    data && data.metrics.totalOrders > 0
      ? data.metrics.totalRevenue / data.metrics.totalOrders
      : 0;

  return (
    <AdminShell
      title="Sales & Revenue Analytics"
      subtitle="Aggregated performance metrics computed directly from MongoDB orders."
    >
      {!data ? (
        <div className="space-y-6 animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="h-28 bg-sand/60 border border-espresso/10" />
            ))}
          </div>
          <div className="h-64 bg-sand/50 border border-espresso/10" />
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 border border-espresso/12 bg-cream-soft">
              <p className="text-[10px] uppercase tracking-[0.22em] text-coffee">
                Gross Revenue
              </p>
              <p className="font-editorial text-4xl text-espresso mt-2">
                {formatCurrency(data.metrics.totalRevenue)}
              </p>
            </div>
            <div className="p-6 border border-espresso/12 bg-cream-soft">
              <p className="text-[10px] uppercase tracking-[0.22em] text-coffee">
                Average Ticket Value
              </p>
              <p className="font-editorial text-4xl text-espresso mt-2">
                {formatCurrency(avgOrderValue)}
              </p>
            </div>
            <div className="p-6 border border-espresso/12 bg-cream-soft">
              <p className="text-[10px] uppercase tracking-[0.22em] text-coffee">
                Total Completed &amp; Active Orders
              </p>
              <p className="font-editorial text-4xl text-espresso mt-2">
                {data.metrics.totalOrders}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="p-6 border border-espresso/12 bg-cream-soft space-y-4">
              <h2 className="font-editorial text-2xl text-espresso">
                Daily Revenue Ledger
              </h2>
              <div className="divide-y divide-espresso/10 text-xs">
                {data.revenueSeries.map((row) => (
                  <div
                    key={row.date}
                    className="py-3 flex items-center justify-between"
                  >
                    <span>
                      {row.label} ({row.date})
                    </span>
                    <span className="text-coffee">{row.orders} orders</span>
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(row.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 border border-espresso/12 bg-cream-soft space-y-4">
              <h2 className="font-editorial text-2xl text-espresso">
                Best-Selling Items
              </h2>
              <div className="divide-y divide-espresso/10 text-xs">
                {data.topProducts.map((tp) => (
                  <div
                    key={tp.name}
                    className="py-3 flex items-center justify-between"
                  >
                    <span className="font-medium">{tp.name}</span>
                    <span className="text-coffee">{tp.count} units</span>
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(tp.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
