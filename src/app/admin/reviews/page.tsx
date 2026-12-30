"use client";

import React, { useEffect, useState } from "react";
import { Trash2, Star } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";

interface AdminReview {
  _id: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  isApproved: boolean;
  isFeatured: boolean;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);

  async function load() {
    const res = await fetch("/api/admin/reviews", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setReviews(d.reviews || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateReview(
    id: string,
    patch: { isApproved?: boolean; isFeatured?: boolean }
  ) {
    await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    load();
  }

  async function removeReview(id: string) {
    await fetch(`/api/admin/reviews?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <AdminShell
      title="Guest Reviews"
      subtitle="Moderate tasting reviews and select testimonials featured on the homepage."
    >
      <div className="space-y-4">
        {reviews.map((r) => (
          <div
            key={r._id}
            className="p-6 border border-espresso/12 bg-cream-soft flex flex-col md:flex-row justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-coffee">
                {Array.from({ length: r.rating }).map((_, idx) => (
                  <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                ))}
                <span className="text-xs text-coffee ml-2">
                  by {r.authorName}
                </span>
              </div>
              <h3 className="font-editorial text-2xl text-espresso">{r.title}</h3>
              <p className="text-sm text-espresso-ink/75">{r.comment}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  updateReview(r._id, { isApproved: !r.isApproved })
                }
                className={`px-3 py-1.5 text-[10px] uppercase tracking-wider ${
                  r.isApproved
                    ? "bg-emerald-100 text-emerald-900"
                    : "bg-red-100 text-red-900"
                }`}
              >
                {r.isApproved ? "Approved" : "Hidden"}
              </button>
              <button
                type="button"
                onClick={() =>
                  updateReview(r._id, { isFeatured: !r.isFeatured })
                }
                className={`px-3 py-1.5 text-[10px] uppercase tracking-wider ${
                  r.isFeatured
                    ? "bg-caramel text-espresso"
                    : "border border-espresso/20"
                }`}
              >
                {r.isFeatured ? "Featured" : "Feature"}
              </button>
              <button
                type="button"
                onClick={() => removeReview(r._id)}
                className="p-2 text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
