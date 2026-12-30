"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatCurrency } from "@/lib/utils";

interface OverviewData {
  metrics: {
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    activeProducts: number;
    pendingOrders: number;
    lowStockCount: number;
    upcomingReservations: number;
    subscribersCount: number;
  };
  recentOrders: Array<{
    _id: string;
    orderNumber: string;
    customerInfo: { fullName: string; email: string };
    pickupLocationName: string;
    orderStatus: string;
    finalTotal: number;
    createdAt: string;
  }>;
  revenueSeries: Array<{
    date: string;
    label: string;
    revenue: number;
    orders: number;
  }>;
  topProducts: Array<{
    name: string;
    count: number;
    revenue: number;
  }>;
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/overview", { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load overview metrics");
        return r.json();
      })
      .then((d) => setData(d))
      .catch(() => setError("Unable to load overview telemetry."))
      .finally(() => setLoading(false));
  }, []);

  const maxRev = Math.max(
    10,
    ...(data?.revenueSeries.map((d) => d.revenue) || [10])
  );

  return (
    <AdminShell
      title="Dashboard Overview"
      subtitle="Local revenue, order queue, stock thresholds, and booking status."
    >
      {loading ? (
        <div className="space-y-8 animate-pulse">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="h-24 bg-sand/60 border border-espresso/10" />
            ))}
          </div>
          <div className="h-64 bg-sand/50 border border-espresso/10" />
        </div>
      ) : error || !data ? (
        <div
          role="alert"
          className="p-6 border border-red-300 bg-red-50 text-sm text-red-900"
        >
          {error || "No telemetry available."}
        </div>
      ) : (
        <div className="space-y-10">
          {/* KPI Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Total Revenue",
                value: formatCurrency(data.metrics.totalRevenue),
              },
              { label: "Total Orders", value: data.metrics.totalOrders },
              { label: "Pending Orders", value: data.metrics.pendingOrders },
              { label: "Total Customers", value: data.metrics.totalCustomers },
              { label: "Active Products", value: data.metrics.activeProducts },
              { label: "Low Stock Alerts", value: data.metrics.lowStockCount },
              {
                label: "Upcoming Tables",
                value: data.metrics.upcomingReservations,
              },
              { label: "Subscribers", value: data.metrics.subscribersCount },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="p-5 border border-espresso/15 bg-cream-soft"
              >
                <p className="text-[10px] uppercase tracking-[0.2em] text-coffee">
                  {kpi.label}
                </p>
                <p className="font-editorial text-3xl md:text-4xl text-espresso mt-2 tabular-nums">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          {/* Chart & Top Products */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 p-6 border border-espresso/15 bg-cream-soft space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl text-espresso">
                  7-Day Revenue
                </h2>
                <Link
                  href="/admin/analytics"
                  className="text-xs uppercase tracking-[0.18em] text-coffee underline underline-offset-4"
                >
                  Full Analytics
                </Link>
              </div>
              <div className="h-56 flex items-end gap-2 sm:gap-3 pt-6 border-b border-espresso/15 pb-2">
                {data.revenueSeries.map((day) => {
                  const pct = Math.max(
                    6,
                    Math.round((day.revenue / maxRev) * 100)
                  );
                  return (
                    <div
                      key={day.date}
                      className="flex-1 flex flex-col items-center justify-end h-full gap-2 min-w-0"
                    >
                      <span className="text-[10px] text-coffee tabular-nums truncate max-w-full">
                        {formatCurrency(day.revenue)}
                      </span>
                      <div
                        className="w-full bg-espresso hover:bg-roasted transition-colors"
                        style={{ height: `${pct}%` }}
                      />
                      <span className="text-[10px] uppercase tracking-wider text-espresso-ink/75">
                        {day.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 p-6 border border-espresso/15 bg-cream-soft space-y-5">
              <h2 className="font-editorial text-2xl text-espresso">
                Top Items
              </h2>
              {data.topProducts.length === 0 ? (
                <p className="text-sm text-espresso-ink/70">No orders yet.</p>
              ) : (
                <div className="divide-y divide-espresso/12">
                  {data.topProducts.map((tp) => (
                    <div
                      key={tp.name}
                      className="py-3 flex items-center justify-between text-sm gap-4"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-espresso truncate">
                          {tp.name}
                        </p>
                        <p className="text-xs text-coffee">{tp.count} sold</p>
                      </div>
                      <span className="font-semibold tabular-nums shrink-0">
                        {formatCurrency(tp.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="border border-espresso/15 bg-cream-soft p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl text-espresso">
                Recent Orders
              </h2>
              <Link
                href="/admin/orders"
                className="text-xs uppercase tracking-[0.18em] text-coffee underline underline-offset-4"
              >
                Manage All Orders
              </Link>
            </div>
            {data.recentOrders.length === 0 ? (
              <p className="text-sm text-espresso-ink/70 py-4">
                No recent orders recorded.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] text-left text-xs">
                  <thead className="border-b border-espresso/15 text-[10px] uppercase tracking-[0.2em] text-coffee">
                    <tr>
                      <th className="py-3 pr-4">Order</th>
                      <th className="py-3 pr-4">Guest</th>
                      <th className="py-3 pr-4">Atelier</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-espresso/10">
                    {data.recentOrders.map((o) => (
                      <tr key={o._id}>
                        <td className="py-3 pr-4 font-mono font-semibold">
                          {o.orderNumber}
                        </td>
                        <td className="py-3 pr-4">{o.customerInfo.fullName}</td>
                        <td className="py-3 pr-4">{o.pickupLocationName}</td>
                        <td className="py-3 pr-4">
                          <span className="px-2 py-0.5 bg-sand text-espresso uppercase tracking-wider text-[10px]">
                            {o.orderStatus}
                          </span>
                        </td>
                        <td className="py-3 text-right font-semibold tabular-nums">
                          {formatCurrency(o.finalTotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
