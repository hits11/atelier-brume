"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not register");
        setLoading(false);
        return;
      }
      await refreshUser();
      router.push("/account");
    } catch {
      setError("Network error during registration.");
      setLoading(false);
    }
  }

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Join the Atelier"
        title="Create Account"
        subtitle="Receive 100 welcome loyalty points immediately upon joining."
        align="center"
      />

      <div className="max-w-md mx-auto px-5 sm:px-6 py-12">
        <form
          onSubmit={handleSubmit}
          className="p-7 sm:p-8 border border-espresso/15 bg-cream-soft space-y-5"
        >
          <div>
            <label
              htmlFor="reg-name"
              className="text-[11px] uppercase tracking-[0.2em] text-coffee block mb-1.5"
            >
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Elena Rostova"
              className="w-full px-4 py-3 bg-cream border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
            />
          </div>
          <div>
            <label
              htmlFor="reg-email"
              className="text-[11px] uppercase tracking-[0.2em] text-coffee block mb-1.5"
            >
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="elena@example.com"
              className="w-full px-4 py-3 bg-cream border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
            />
          </div>
          <div>
            <label
              htmlFor="reg-phone"
              className="text-[11px] uppercase tracking-[0.2em] text-coffee block mb-1.5"
            >
              Phone (Optional)
            </label>
            <input
              id="reg-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (212) 555-0190"
              className="w-full px-4 py-3 bg-cream border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
            />
          </div>
          <div>
            <label
              htmlFor="reg-password"
              className="text-[11px] uppercase tracking-[0.2em] text-coffee block mb-1.5"
            >
              Password (Min. 8 characters)
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={8}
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
            {loading ? "Creating Account..." : "Join Atelier Brume"}
          </button>

          <p className="pt-4 border-t border-espresso/12 text-xs text-center text-espresso-ink/75">
            Already a member?{" "}
            <Link
              href="/login"
              className="text-espresso font-semibold underline underline-offset-4"
            >
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
