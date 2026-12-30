"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { LocationDTO } from "@/types";

export default function AdminLocationsPage() {
  const [locations, setLocations] = useState<
    (LocationDTO & { isActive: boolean })[]
  >([]);
  const [name, setName] = useState("");
  const [city, setCity] = useState("New York");
  const [postcode, setPostcode] = useState("");
  const [address, setAddress] = useState("");
  const phone = "+1 (212) 555-0199";

  async function load() {
    const res = await fetch("/api/admin/locations", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setLocations(d.locations || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/locations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        city,
        postcode,
        address,
        phone,
        email: "concierge@atelierbrume.local",
        description: "Demo specialty coffee salon created via Admin Dashboard.",
      }),
    });
    if (res.ok) {
      setName("");
      setPostcode("");
      setAddress("");
      load();
    }
  }

  async function toggleActive(loc: LocationDTO & { isActive: boolean }) {
    await fetch("/api/admin/locations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: loc._id, isActive: !loc.isActive }),
    });
    load();
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Remove this location?")) return;
    await fetch(`/api/admin/locations?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <AdminShell
      title="Store Locations (Demo)"
      subtitle="Manage demo coffee bar locations, hours, and active pickup points."
    >
      <div className="space-y-8">
        <form
          onSubmit={handleCreate}
          className="p-6 border border-espresso/12 bg-cream-soft grid grid-cols-1 md:grid-cols-5 gap-3"
        >
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Location Name (Demo)"
            className="px-3.5 py-2.5 bg-cream border border-espresso/20 text-xs"
          />
          <input
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
            className="px-3.5 py-2.5 bg-cream border border-espresso/20 text-xs"
          />
          <input
            required
            value={postcode}
            onChange={(e) => setPostcode(e.target.value)}
            placeholder="Postcode"
            className="px-3.5 py-2.5 bg-cream border border-espresso/20 text-xs"
          />
          <input
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street Address"
            className="px-3.5 py-2.5 bg-cream border border-espresso/20 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 bg-espresso text-cream text-xs uppercase tracking-wider py-2.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Location</span>
          </button>
        </form>

        <div className="border border-espresso/12 bg-cream-soft overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-espresso/15 text-[10px] uppercase tracking-[0.2em] text-coffee">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">City / Postcode</th>
                <th className="p-4">Address</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso/10">
              {locations.map((l) => (
                <tr key={l._id}>
                  <td className="p-4 font-medium">{l.name}</td>
                  <td className="p-4">
                    {l.city} · {l.postcode}
                  </td>
                  <td className="p-4">{l.address}</td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => toggleActive(l)}
                      className={`px-2.5 py-1 text-[10px] uppercase ${
                        l.isActive
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-red-100 text-red-900"
                      }`}
                    >
                      {l.isActive ? "Active" : "Closed"}
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(l._id)}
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
