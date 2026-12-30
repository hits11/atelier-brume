"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

export default function AdminLoyaltyPage() {
  const [pointsPerDollar, setPointsPerDollar] = useState(10);
  const [connoisseurMin, setConnoisseurMin] = useState(500);
  const [reserveMin, setReserveMin] = useState(1500);
  const [transactions, setTransactions] = useState<
    Array<{
      _id: string;
      type: string;
      points: number;
      description: string;
      balanceAfter: number;
      createdAt: string;
      userId?: { name: string; email: string };
    }>
  >([]);
  const [saved, setSaved] = useState("");

  async function load() {
    const res = await fetch("/api/admin/loyalty", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      if (d.settings) {
        setPointsPerDollar(d.settings.loyaltyPointsPerDollar ?? 10);
        setConnoisseurMin(d.settings.loyaltyTiers?.connoisseurMin ?? 500);
        setReserveMin(d.settings.loyaltyTiers?.atelierReserveMin ?? 1500);
      }
      setTransactions(d.transactions || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved("");
    const res = await fetch("/api/admin/loyalty", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        loyaltyPointsPerDollar: Number(pointsPerDollar),
        loyaltyTiers: {
          ritualistMin: 0,
          connoisseurMin: Number(connoisseurMin),
          atelierReserveMin: Number(reserveMin),
        },
      }),
    });
    if (res.ok) setSaved("Loyalty configuration saved.");
  }

  return (
    <AdminShell
      title="Loyalty Configuration"
      subtitle="Control points-per-dollar earn rates, tier thresholds, and audit member transactions."
    >
      <div className="space-y-10">
        <form
          onSubmit={handleSave}
          className="p-6 border border-espresso/12 bg-cream-soft grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label className="text-[10px] uppercase tracking-[0.2em] text-coffee block mb-1.5">
              Points Earned / $1
            </label>
            <input
              type="number"
              value={pointsPerDollar}
              onChange={(e) => setPointsPerDollar(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-cream border border-espresso/20 text-sm"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-[0.2em] text-coffee block mb-1.5">
              Connoisseur Tier Min
            </label>
            <input
              type="number"
              value={connoisseurMin}
              onChange={(e) => setConnoisseurMin(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-cream border border-espresso/20 text-sm"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-[0.2em] text-coffee block mb-1.5">
              Atelier Reserve Min
            </label>
            <input
              type="number"
              value={reserveMin}
              onChange={(e) => setReserveMin(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-cream border border-espresso/20 text-sm"
            />
          </div>
          <button
            type="submit"
            className="py-3 bg-espresso text-cream text-xs uppercase tracking-[0.2em]"
          >
            Save Rules
          </button>
          {saved && (
            <p className="md:col-span-4 text-xs text-emerald-800">{saved}</p>
          )}
        </form>

        <div className="border border-espresso/12 bg-cream-soft overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-espresso/15 text-[10px] uppercase tracking-[0.2em] text-coffee">
              <tr>
                <th className="p-4">Member</th>
                <th className="p-4">Description</th>
                <th className="p-4">Points</th>
                <th className="p-4">Balance After</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso/10">
              {transactions.map((t) => (
                <tr key={t._id}>
                  <td className="p-4 font-medium">
                    {t.userId?.name || "Member"}
                  </td>
                  <td className="p-4">{t.description}</td>
                  <td className="p-4 font-semibold tabular-nums">
                    {t.points >= 0 ? `+${t.points}` : t.points}
                  </td>
                  <td className="p-4 tabular-nums">{t.balanceAfter}</td>
                  <td className="p-4 text-coffee">
                    {new Date(t.createdAt).toLocaleDateString()}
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
