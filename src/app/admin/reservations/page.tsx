"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

interface ReservationRow {
  _id: string;
  reservationCode: string;
  locationName: string;
  date: string;
  time: string;
  guests: number;
  fullName: string;
  email: string;
  phone: string;
  specialRequests?: string;
  status: string;
}

export default function AdminReservationsPage() {
  const [reservations, setReservations] = useState<ReservationRow[]>([]);

  async function load() {
    const res = await fetch("/api/admin/reservations", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setReservations(d.reservations || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: string, status: string) {
    await fetch("/api/admin/reservations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  }

  return (
    <AdminShell
      title="Table Reservations"
      subtitle="Manage salon seating bookings and tasting appointments."
    >
      <div className="border border-espresso/12 bg-cream-soft overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-espresso/15 text-[10px] uppercase tracking-[0.2em] text-coffee">
            <tr>
              <th className="p-4">Code</th>
              <th className="p-4">Guest</th>
              <th className="p-4">Atelier</th>
              <th className="p-4">Date &amp; Time</th>
              <th className="p-4">Party</th>
              <th className="p-4">Notes</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-espresso/10">
            {reservations.map((r) => (
              <tr key={r._id}>
                <td className="p-4 font-mono font-semibold">
                  {r.reservationCode}
                </td>
                <td className="p-4">
                  <p className="font-medium">{r.fullName}</p>
                  <p className="text-[11px] text-coffee">{r.email}</p>
                </td>
                <td className="p-4">{r.locationName}</td>
                <td className="p-4">
                  {r.date} · {r.time}
                </td>
                <td className="p-4">{r.guests}</td>
                <td className="p-4 max-w-xs truncate">
                  {r.specialRequests || "—"}
                </td>
                <td className="p-4">
                  <select
                    value={r.status}
                    onChange={(e) => updateStatus(r._id, e.target.value)}
                    className="px-2.5 py-1.5 bg-cream border border-espresso/20 text-xs"
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Seated">Seated</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
