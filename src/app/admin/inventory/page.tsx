"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

interface InventoryRow {
  _id: string;
  sku: string;
  stockQuantity: number;
  lowStockThreshold: number;
  unit: string;
  supplier: string;
  status: "in_stock" | "low_stock" | "out_of_stock";
  product?: {
    name: string;
    categoryName: string;
  };
}

export default function AdminInventoryPage() {
  const [items, setItems] = useState<InventoryRow[]>([]);

  async function load() {
    const res = await fetch("/api/admin/inventory", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setItems(data.inventory || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function adjustStock(row: InventoryRow, delta: number) {
    await fetch("/api/admin/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: row._id,
        stockQuantity: Math.max(0, row.stockQuantity + delta),
      }),
    });
    load();
  }

  return (
    <AdminShell
      title="Inventory Control"
      subtitle="Monitor roastery stock levels, automatic low-stock thresholds, and restock quantities."
    >
      <div className="border border-espresso/12 bg-cream-soft overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-espresso/15 text-[10px] uppercase tracking-[0.2em] text-coffee">
            <tr>
              <th className="p-4">SKU</th>
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Quantity</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Quick Restock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-espresso/10">
            {items.map((item) => (
              <tr key={item._id}>
                <td className="p-4 font-mono">{item.sku}</td>
                <td className="p-4 font-medium text-espresso">
                  {item.product?.name || "Archived"}
                </td>
                <td className="p-4 text-coffee">
                  {item.product?.categoryName || "-"}
                </td>
                <td className="p-4 font-semibold tabular-nums">
                  {item.stockQuantity} {item.unit}
                </td>
                <td className="p-4">
                  <span
                    className={`px-2.5 py-1 text-[10px] uppercase tracking-wider ${
                      item.status === "in_stock"
                        ? "bg-emerald-100 text-emerald-900"
                        : item.status === "low_stock"
                        ? "bg-amber-100 text-amber-900"
                        : "bg-red-100 text-red-900"
                    }`}
                  >
                    {item.status.replace("_", " ")}
                  </span>
                </td>
                <td className="p-4 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => adjustStock(item, -5)}
                    className="px-2.5 py-1 border border-espresso/20 hover:bg-cream-secondary"
                  >
                    -5
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustStock(item, 25)}
                    className="px-2.5 py-1 bg-espresso text-cream hover:bg-coffee"
                  >
                    +25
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
