"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";

interface CouponRow {
  _id: string;
  code: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  usedCount: number;
  usageLimit: number;
  isActive: boolean;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    "percentage"
  );
  const [discountValue, setDiscountValue] = useState("15");

  async function load() {
    const res = await fetch("/api/admin/coupons", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setCoupons(d.coupons || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        description,
        discountType,
        discountValue: Number(discountValue),
      }),
    });
    if (res.ok) {
      setCode("");
      setDescription("");
      load();
    }
  }

  async function toggle(c: CouponRow) {
    await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c._id, isActive: !c.isActive }),
    });
    load();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/admin/coupons?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <AdminShell
      title="Coupons & Promotions"
      subtitle="Create seasonal privilege codes and monitor redemptions."
    >
      <div className="space-y-8">
        <form
          onSubmit={handleCreate}
          className="p-6 border border-espresso/12 bg-cream-soft grid grid-cols-1 md:grid-cols-5 gap-3"
        >
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="CODE (e.g. ESPRESSO15)"
            className="px-3.5 py-2.5 bg-cream border border-espresso/20 text-xs uppercase"
          />
          <input
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="px-3.5 py-2.5 bg-cream border border-espresso/20 text-xs md:col-span-2"
          />
          <div className="flex gap-2">
            <select
              value={discountType}
              onChange={(e) =>
                setDiscountType(e.target.value as "percentage" | "fixed")
              }
              className="px-2 py-2.5 bg-cream border border-espresso/20 text-xs"
            >
              <option value="percentage">%</option>
              <option value="fixed">$</option>
            </select>
            <input
              type="number"
              required
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="w-full px-3 py-2.5 bg-cream border border-espresso/20 text-xs"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 bg-espresso text-cream text-xs uppercase tracking-wider py-2.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create</span>
          </button>
        </form>

        <div className="border border-espresso/12 bg-cream-soft overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-espresso/15 text-[10px] uppercase tracking-[0.2em] text-coffee">
              <tr>
                <th className="p-4">Code</th>
                <th className="p-4">Benefit</th>
                <th className="p-4">Usage</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso/10">
              {coupons.map((c) => (
                <tr key={c._id}>
                  <td className="p-4 font-mono font-semibold">{c.code}</td>
                  <td className="p-4">
                    <span className="font-medium">
                      {c.discountType === "percentage"
                        ? `${c.discountValue}% off`
                        : `$${c.discountValue} off`}
                    </span>{" "}
                    — {c.description}
                  </td>
                  <td className="p-4 tabular-nums">
                    {c.usedCount} / {c.usageLimit}
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => toggle(c)}
                      className={`px-2.5 py-1 text-[10px] uppercase ${
                        c.isActive
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-red-100 text-red-900"
                      }`}
                    >
                      {c.isActive ? "Active" : "Paused"}
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(c._id)}
                      className="text-red-700 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
