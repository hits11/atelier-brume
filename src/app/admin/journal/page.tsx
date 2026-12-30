"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { BlogPostDTO } from "@/types";

export default function AdminJournalPage() {
  const [posts, setPosts] = useState<(BlogPostDTO & { isPublished: boolean })[]>(
    []
  );
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Coffee Culture");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");

  async function load() {
    const res = await fetch("/api/admin/journal", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setPosts(d.posts || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/journal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        category,
        excerpt,
        content,
        authorName: "Atelier Editorial",
      }),
    });
    if (res.ok) {
      setTitle("");
      setExcerpt("");
      setContent("");
      setShowForm(false);
      load();
    }
  }

  async function togglePublish(p: BlogPostDTO & { isPublished: boolean }) {
    await fetch("/api/admin/journal", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p._id, isPublished: !p.isPublished }),
    });
    load();
  }

  async function removePost(id: string) {
    await fetch(`/api/admin/journal?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <AdminShell
      title="Journal & Blog Management"
      subtitle="Publish editorial essays, origin dispatches, and brewing guides."
    >
      <div className="space-y-6">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 px-5 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.18em]"
          >
            <Plus className="w-4 h-4" />
            <span>{showForm ? "Cancel" : "Publish Article"}</span>
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleCreate}
            className="p-6 border border-espresso/12 bg-cream-soft space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Article Headline"
                className="px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
              >
                <option>Coffee Culture</option>
                <option>Brewing Guides</option>
                <option>Coffee Origins</option>
                <option>Lifestyle</option>
                <option>Behind the Scenes</option>
                <option>Brand Stories</option>
              </select>
            </div>
            <input
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Short Editorial Excerpt"
              className="w-full px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
            />
            <textarea
              required
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Full editorial copy..."
              className="w-full px-4 py-2.5 bg-cream border border-espresso/20 text-sm"
            />
            <button
              type="submit"
              className="px-7 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.2em]"
            >
              Save &amp; Publish
            </button>
          </form>
        )}

        <div className="border border-espresso/12 bg-cream-soft overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-espresso/15 text-[10px] uppercase tracking-[0.2em] text-coffee">
              <tr>
                <th className="p-4">Title</th>
                <th className="p-4">Category</th>
                <th className="p-4">Author</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso/10">
              {posts.map((p) => (
                <tr key={p._id}>
                  <td className="p-4 font-medium text-espresso">{p.title}</td>
                  <td className="p-4 text-coffee">{p.category}</td>
                  <td className="p-4">{p.authorName}</td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => togglePublish(p)}
                      className={`px-2.5 py-1 text-[10px] uppercase ${
                        p.isPublished
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {p.isPublished ? "Published" : "Draft"}
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => removePost(p._id)}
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
