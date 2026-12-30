"use client";

import React, { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";

interface SubRow {
  _id: string;
  email: string;
  name?: string;
  source: string;
  status: string;
  createdAt: string;
}

export default function AdminNewsletterPage() {
  const [subs, setSubs] = useState<SubRow[]>([]);

  async function load() {
    const res = await fetch("/api/admin/newsletter", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setSubs(d.subscribers || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id: string) {
    await fetch(`/api/admin/newsletter?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <AdminShell
      title="Newsletter Subscribers"
      subtitle="Dispatch audience captured across the homepage and footer forms."
    >
      <div className="border border-espresso/12 bg-cream-soft overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-espresso/15 text-[10px] uppercase tracking-[0.2em] text-coffee">
            <tr>
              <th className="p-4">Email</th>
              <th className="p-4">Source</th>
              <th className="p-4">Status</th>
              <th className="p-4">Subscribed On</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-espresso/10">
            {subs.map((s) => (
              <tr key={s._id}>
                <td className="p-4 font-medium text-espresso">{s.email}</td>
                <td className="p-4 uppercase text-[10px] text-coffee">
                  {s.source}
                </td>
                <td className="p-4">
                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-900 text-[10px] uppercase">
                    {s.status}
                  </span>
                </td>
                <td className="p-4 text-coffee">
                  {new Date(s.createdAt).toLocaleDateString()}
                </td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() => remove(s._id)}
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
    </AdminShell>
  );
}
