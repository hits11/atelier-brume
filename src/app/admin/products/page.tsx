"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { CategoryDTO, ProductDTO } from "@/types";
import { formatCurrency } from "@/lib/utils";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("6.00");
  const [categoryId, setCategoryId] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [origin, setOrigin] = useState("Huila, Colombia");
  const [image, setImage] = useState("/images/drink-latte.jpg");

  async function loadData() {
    const [pRes, cRes] = await Promise.all([
      fetch("/api/admin/products", { cache: "no-store" }),
      fetch("/api/admin/categories", { cache: "no-store" }),
    ]);
    if (pRes.ok) {
      const pData = await pRes.json();
      setProducts(pData.products || []);
    }
    if (cRes.ok) {
      const cData = await cRes.json();
      setCategories(cData.categories || []);
      if (!categoryId && cData.categories?.[0]) {
        setCategoryId(cData.categories[0]._id);
      }
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        price: Number(price),
        categoryId,
        shortDescription,
        description: description || shortDescription,
        origin,
        image,
      }),
    });
    if (res.ok) {
      setName("");
      setShortDescription("");
      setDescription("");
      setShowForm(false);
      await loadData();
    }
  }

  async function toggleField(
    id: string,
    field: "isAvailable" | "isFeatured" | "isSignature",
    val: boolean
  ) {
    await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !val }),
    });
    await loadData();
  }

  async function updatePrice(id: string, currentPrice: number) {
    const input = window.prompt("Enter new price (USD):", String(currentPrice));
    if (!input) return;
    const nextPrice = Number(input);
    if (Number.isNaN(nextPrice) || nextPrice < 0) return;
    await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: nextPrice }),
    });
    await loadData();
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this product permanently?")) return;
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    await loadData();
  }

  return (
    <AdminShell
      title="Product Catalog"
      subtitle="Create menu offerings, adjust pricing, and toggle availability or featured badges."
    >
      <div className="space-y-6">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 px-5 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.18em]"
          >
            <Plus className="w-4 h-4" />
            <span>{showForm ? "Cancel" : "Add New Product"}</span>
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleCreate}
            className="p-6 border border-espresso/15 bg-cream-soft grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Product Name"
              className="px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
            />
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
            >
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              step="0.25"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Price"
              className="px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
            />
            <input
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="Origin"
              className="px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
            />
            <select
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="px-4 py-2.5 bg-cream border border-espresso/20 text-sm md:col-span-2"
            >
              <option value="/images/drink-espresso.jpg">Espresso Photography</option>
              <option value="/images/drink-latte.jpg">Latte &amp; Flat White Photography</option>
              <option value="/images/drink-coldbrew.jpg">Cold Brew Photography</option>
              <option value="/images/drink-matcha.jpg">Matcha Photography</option>
              <option value="/images/bakery-croissant.jpg">Bakery &amp; Pastry Photography</option>
            </select>
            <input
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Short Editorial Summary"
              className="px-4 py-2.5 bg-cream border border-espresso/20 text-sm md:col-span-2"
            />
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Full tasting notes & brewing description"
              className="px-4 py-2.5 bg-cream border border-espresso/20 text-sm md:col-span-2"
            />
            <button
              type="submit"
              className="md:col-span-2 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.2em]"
            >
              Create Product
            </button>
          </form>
        )}

        <div className="border border-espresso/12 bg-cream-soft overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-espresso/15 text-[10px] uppercase tracking-[0.2em] text-coffee">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Available</th>
                <th className="p-4">Featured</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso/10">
              {products.map((p) => (
                <tr key={p._id}>
                  <td className="p-4 font-medium text-espresso">{p.name}</td>
                  <td className="p-4 text-coffee">{p.categoryName}</td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => updatePrice(p._id, p.price)}
                      className="underline tabular-nums hover:text-coffee"
                    >
                      {formatCurrency(p.price)}
                    </button>
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() =>
                        toggleField(p._id, "isAvailable", p.isAvailable)
                      }
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-wider ${
                        p.isAvailable
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-red-100 text-red-900"
                      }`}
                    >
                      {p.isAvailable ? "Active" : "Hidden"}
                    </button>
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() =>
                        toggleField(p._id, "isFeatured", p.isFeatured)
                      }
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-wider ${
                        p.isFeatured
                          ? "bg-caramel/25 text-espresso"
                          : "bg-cream-secondary text-coffee"
                      }`}
                    >
                      {p.isFeatured ? "Featured" : "Standard"}
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(p._id)}
                      aria-label={`Delete ${p.name}`}
                      className="text-red-700 hover:text-red-900 p-1"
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
