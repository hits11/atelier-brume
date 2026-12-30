"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";

interface AdminCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function load() {
    const res = await fetch("/api/admin/categories", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setCategories(data.categories || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, sortOrder: categories.length + 1 }),
    });
    if (res.ok) {
      setName("");
      setDescription("");
      load();
    }
  }

  async function toggleActive(cat: AdminCategory) {
    await fetch("/api/admin/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: cat._id,
        name: cat.name,
        description: cat.description,
        sortOrder: cat.sortOrder,
        isActive: !cat.isActive,
      }),
    });
    load();
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Remove this category?")) return;
    await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <AdminShell
      title="Menu Categories"
      subtitle="Organize espresso, signature drinks, matcha, tea, and bakery classifications."
    >
      <div className="space-y-8">
        <form
          onSubmit={handleCreate}
          className="p-6 border border-espresso/12 bg-cream-soft grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New Category Name"
            className="px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description"
            className="px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 bg-espresso text-cream text-xs uppercase tracking-[0.18em] py-2.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
          </button>
        </form>

        <div className="border border-espresso/12 bg-cream-soft overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-espresso/15 text-[10px] uppercase tracking-[0.2em] text-coffee">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Slug</th>
                <th className="p-4">Description</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso/10">
              {categories.map((c) => (
                <tr key={c._id}>
                  <td className="p-4 font-medium text-espresso">{c.name}</td>
                  <td className="p-4 font-mono text-coffee">{c.slug}</td>
                  <td className="p-4 text-espresso-ink/75">{c.description}</td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => toggleActive(c)}
                      className={`px-2.5 py-1 text-[10px] uppercase ${
                        c.isActive
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-red-100 text-red-900"
                      }`}
                    >
                      {c.isActive ? "Active" : "Disabled"}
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
