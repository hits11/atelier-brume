"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatCurrency } from "@/lib/utils";

interface AdminOrder {
  _id: string;
  orderNumber: string;
  customerInfo: { fullName: string; email: string; phone: string };
  pickupLocationName: string;
  pickupDate: string;
  pickupTime: string;
  orderStatus: string;
  paymentStatus: string;
  finalTotal: number;
  items: Array<{ name: string; quantity: number; size: string }>;
}

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready for Pickup",
  "Completed",
  "Cancelled",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");

  async function load() {
    const qs = new URLSearchParams();
    if (statusFilter !== "All") qs.set("status", statusFilter);
    if (search.trim()) qs.set("search", search.trim());
    const res = await fetch(`/api/admin/orders?${qs.toString()}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders || []);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  async function updateStatus(id: string, orderStatus: string) {
    await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus }),
    });
    load();
  }

  async function updatePayment(id: string, paymentStatus: string) {
    await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentStatus }),
    });
    load();
  }

  return (
    <AdminShell
      title="Order Management"
      subtitle="Track pickup orders, update preparation milestones, and manage mock payment states."
    >
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          <div className="flex flex-wrap gap-2">
            {["All", ...ORDER_STATUSES].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 text-[10px] uppercase tracking-[0.16em] border ${
                  statusFilter === st
                    ? "bg-espresso text-cream border-espresso"
                    : "bg-cream-soft border-espresso/15"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              load();
            }}
            className="flex gap-2"
          >
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order # or guest..."
              className="px-3.5 py-2 bg-cream-soft border border-espresso/20 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-espresso text-cream text-xs uppercase tracking-wider"
            >
              Search
            </button>
          </form>
        </div>

        <div className="border border-espresso/12 bg-cream-soft overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-espresso/15 text-[10px] uppercase tracking-[0.2em] text-coffee">
              <tr>
                <th className="p-4">Order</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Items</th>
                <th className="p-4">Pickup</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Order Status</th>
                <th className="p-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso/10">
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="p-4 font-mono font-semibold">{o.orderNumber}</td>
                  <td className="p-4">
                    <p className="font-medium text-espresso">
                      {o.customerInfo.fullName}
                    </p>
                    <p className="text-[11px] text-coffee">
                      {o.customerInfo.email}
                    </p>
                  </td>
                  <td className="p-4">
                    {o.items.map((it, idx) => (
                      <div key={idx}>
                        {it.quantity}x {it.name} ({it.size})
                      </div>
                    ))}
                  </td>
                  <td className="p-4">
                    <p>{o.pickupLocationName}</p>
                    <p className="text-[11px] text-coffee">
                      {o.pickupDate} · {o.pickupTime}
                    </p>
                  </td>
                  <td className="p-4">
                    <select
                      value={o.paymentStatus}
                      onChange={(e) => updatePayment(o._id, e.target.value)}
                      className="px-2 py-1 bg-cream border border-espresso/20 text-[11px] uppercase"
                    >
                      <option value="paid">paid</option>
                      <option value="pending">pending</option>
                      <option value="refunded">refunded</option>
                    </select>
                  </td>
                  <td className="p-4">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => updateStatus(o._id, e.target.value)}
                      className="px-2.5 py-1.5 bg-cream border border-espresso/20 text-xs"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-right font-semibold tabular-nums">
                    {formatCurrency(o.finalTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
