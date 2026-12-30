"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, requireAdmin: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid administrator credentials");
        setLoading(false);
        return;
      }
      await refreshUser();
      router.push("/admin");
    } catch {
      setError("Network error");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-espresso text-cream flex items-center justify-center p-5">
      <div className="w-full max-w-md border border-cream/20 bg-espresso-deep p-7 sm:p-10 space-y-6">
        <div className="space-y-2 border-b border-cream/15 pb-5">
          <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-caramel-light">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Restricted Console</span>
          </div>
          <h1 className="font-editorial text-4xl">Atelier Brume Admin</h1>
          <p className="text-xs text-cream/75">
            Role-verified sign in for local store management.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="text-[10px] uppercase tracking-[0.2em] text-caramel-light block mb-1.5"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@atelierbrume.local"
              className="w-full px-4 py-3 bg-cream/[0.06] border border-cream/20 text-sm text-cream placeholder:text-cream/45 focus:outline-none focus:border-caramel"
            />
          </div>
          <div>
            <label
              htmlFor="admin-password"
              className="text-[10px] uppercase tracking-[0.2em] text-caramel-light block mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-cream/[0.06] border border-cream/20 text-sm text-cream placeholder:text-cream/45 focus:outline-none focus:border-caramel"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 bg-red-950/80 border border-red-400/50 text-xs text-red-200"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-caramel text-espresso text-xs uppercase tracking-[0.22em] font-semibold hover:bg-caramel-light transition-colors disabled:opacity-50"
          >
            {loading ? "Authenticating..." : "Enter Admin Console"}
          </button>
        </form>

        <div className="pt-4 border-t border-cream/15 text-[11px] text-cream/70 flex items-center justify-between">
          <span>Local seed: admin@atelierbrume.local</span>
          <Link href="/" className="underline hover:text-white">
            Public Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
