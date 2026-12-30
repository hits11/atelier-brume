"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";

export default function LoginPage() {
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
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        setLoading(false);
        return;
      }
      await refreshUser();
      router.push(data.user.role === "admin" ? "/admin" : "/account");
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Member Access"
        title="Sign In"
        subtitle="Access saved favourites, order history, and Atelier Loyalty Rewards."
        align="center"
      />

      <div className="max-w-md mx-auto px-5 sm:px-6 py-12">
        <form
          onSubmit={handleSubmit}
          className="p-7 sm:p-8 border border-espresso/15 bg-cream-soft space-y-5"
        >
          <div>
            <label
              htmlFor="login-email"
              className="text-[11px] uppercase tracking-[0.2em] text-coffee block mb-1.5"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="claire.moreau@example.local"
              className="w-full px-4 py-3 bg-cream border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
            />
          </div>
          <div>
            <label
              htmlFor="login-password"
              className="text-[11px] uppercase tracking-[0.2em] text-coffee block mb-1.5"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-cream border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 bg-red-50 border border-red-300 text-xs text-red-900"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-espresso text-cream text-xs uppercase tracking-[0.22em] font-semibold hover:bg-coffee transition-colors disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

          <div className="pt-4 border-t border-espresso/12 text-xs text-center space-y-2">
            <p className="text-espresso-ink/75">
              New to Atelier Brume?{" "}
              <Link
                href="/register"
                className="text-espresso font-semibold underline underline-offset-4"
              >
                Create Member Account
              </Link>
            </p>
            <p className="text-[11px] text-coffee">
              Demo customer: claire.moreau@example.local / Customer!2026
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
