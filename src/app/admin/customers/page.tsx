"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatCurrency } from "@/lib/utils";

interface CustomerRow {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  loyaltyPoints: number;
  loyaltyTier: string;
  orderCount: number;
  totalSpent: number;
  isActive: boolean;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);

  async function load() {
    const res = await fetch("/api/admin/customers", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setCustomers(d.customers || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function adjustPoints(userId: string) {
    const input = window.prompt("Enter points adjustment (e.g. 100 or -50):", "100");
    if (!input) return;
    const pts = Number(input);
    if (Number.isNaN(pts) || pts === 0) return;
    await fetch("/api/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        pointsAdjustment: pts,
        reason: "Admin console goodwill adjustment",
      }),
    });
    load();
  }

  return (
    <AdminShell
      title="Customer Directory"
      subtitle="View member profiles, lifetime order spend, and manage loyalty point balances."
    >
      <div className="border border-espresso/12 bg-cream-soft overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-espresso/15 text-[10px] uppercase tracking-[0.2em] text-coffee">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Tier</th>
              <th className="p-4">Points</th>
              <th className="p-4">Orders</th>
              <th className="p-4">Total Spend</th>
              <th className="p-4 text-right">Loyalty Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-espresso/10">
            {customers.map((c) => (
              <tr key={c._id}>
                <td className="p-4 font-medium text-espresso">{c.name}</td>
                <td className="p-4 text-coffee">{c.email}</td>
                <td className="p-4">{c.loyaltyTier}</td>
                <td className="p-4 font-semibold tabular-nums">
                  {c.loyaltyPoints} pts
                </td>
                <td className="p-4 tabular-nums">{c.orderCount}</td>
                <td className="p-4 tabular-nums">
                  {formatCurrency(c.totalSpent)}
                </td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() => adjustPoints(c._id)}
                    className="px-3 py-1.5 border border-espresso/25 hover:bg-cream-secondary text-[11px] uppercase tracking-wider"
                  >
                    Adjust Pts
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
