"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LogOut, Sparkles, Package, Heart, MapPin, Plus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";
import { formatCurrency } from "@/lib/utils";

export default function AccountPage() {
  const router = useRouter();
  const { user, loading, refreshUser, logout } = useAuth();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [addresses, setAddresses] = useState<
    Array<{
      label: string;
      street: string;
      city: string;
      postcode: string;
      country: string;
      isDefault: boolean;
    }>
  >([]);
  const [newLabel, setNewLabel] = useState("Home");
  const [newStreet, setNewStreet] = useState("");
  const [newCity, setNewCity] = useState("New York");
  const [newPostcode, setNewPostcode] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
    if (user) {
      setName(user.name);
      setPhone(user.phone || "");
      setAddresses(user.savedAddresses || []);
    }
  }, [user, loading, router]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaveMessage("");
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, savedAddresses: addresses }),
      });
      if (res.ok) {
        await refreshUser();
        setSaveMessage("Profile updated.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!newStreet.trim() || !newPostcode.trim()) return;
    const nextAddresses = [
      ...addresses,
      {
        label: newLabel || "Address",
        street: newStreet.trim(),
        city: newCity.trim(),
        postcode: newPostcode.trim(),
        country: "United States",
        isDefault: addresses.length === 0,
      },
    ];
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, savedAddresses: nextAddresses }),
    });
    if (res.ok) {
      setNewStreet("");
      setNewPostcode("");
      await refreshUser();
      setSaveMessage("Address added.");
    }
  }

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-cream pt-32 pb-20">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 space-y-8 animate-pulse">
          <div className="space-y-3 pb-8 border-b border-espresso/12">
            <div className="h-3 w-36 bg-sand" />
            <div className="h-10 w-64 bg-sand" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-6 h-72 bg-sand/60" />
            <div className="lg:col-span-6 h-72 bg-sand/60" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow={`Member Tier · ${user.loyaltyTier}`}
        title={`Welcome, ${user.name}`}
        subtitle="Manage your profile, saved addresses, favourite pours, and pickup orders."
      />

      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 py-12 md:py-14 space-y-12">
        {/* Quick Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-espresso/15">
          <div className="flex flex-wrap gap-3">
            <Link
              href="/account/orders"
              className="px-5 py-2.5 bg-espresso text-cream text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center gap-2 hover:bg-coffee transition-colors"
            >
              <Package className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Order History</span>
            </Link>
            <Link
              href="/loyalty"
              className="px-5 py-2.5 border border-espresso/30 text-xs uppercase tracking-[0.18em] font-medium inline-flex items-center gap-2 hover:border-espresso transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-coffee" aria-hidden="true" />
              <span>Loyalty ({user.loyaltyPoints} pts)</span>
            </Link>
            {user.role === "admin" && (
              <Link
                href="/admin"
                className="px-5 py-2.5 bg-caramel text-espresso text-xs uppercase tracking-[0.18em] font-semibold hover:bg-caramel-light transition-colors"
              >
                Open Admin Console
              </Link>
            )}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-coffee hover:text-espresso"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Profile Editor */}
          <div className="lg:col-span-6 space-y-10">
            <form
              onSubmit={handleSaveProfile}
              className="pt-6 border-t border-espresso/20 space-y-5"
            >
              <h2 className="font-editorial text-3xl text-espresso">
                Personal Details
              </h2>
              <div>
                <label
                  htmlFor="acct-name"
                  className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="acct-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
                />
              </div>
              <div>
                <label
                  htmlFor="acct-email"
                  className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
                >
                  Email (Read-Only)
                </label>
                <input
                  id="acct-email"
                  value={user.email}
                  disabled
                  className="w-full px-4 py-3 bg-sand/60 border border-espresso/15 text-sm text-espresso-ink/70"
                />
              </div>
              <div>
                <label
                  htmlFor="acct-phone"
                  className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1.5"
                >
                  Phone Number
                </label>
                <input
                  id="acct-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-7 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-coffee transition-colors disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
              {saveMessage && (
                <p
                  role="status"
                  className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-2"
                >
                  {saveMessage}
                </p>
              )}
            </form>

            {/* Saved Addresses */}
            <div className="pt-6 border-t border-espresso/20 space-y-5">
              <h2 className="font-editorial text-3xl text-espresso flex items-center gap-2">
                <MapPin className="w-5 h-5 text-coffee" aria-hidden="true" />
                <span>Saved Addresses</span>
              </h2>
              {addresses.length === 0 ? (
                <p className="text-xs text-espresso-ink/70">
                  No saved addresses yet.
                </p>
              ) : (
                <div className="divide-y divide-espresso/12 border-y border-espresso/15">
                  {addresses.map((addr, idx) => (
                    <div
                      key={idx}
                      className="py-3.5 text-xs flex justify-between items-center gap-4"
                    >
                      <div>
                        <span className="font-semibold uppercase tracking-wider text-coffee">
                          {addr.label}
                        </span>
                        <p className="text-espresso mt-1">
                          {addr.street}, {addr.city} {addr.postcode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next = addresses.filter((_, i) => i !== idx);
                          setAddresses(next);
                        }}
                        className="text-espresso/60 hover:text-espresso text-[11px] uppercase tracking-wider"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddAddress} className="space-y-3 pt-2">
                <p className="text-[11px] uppercase tracking-[0.18em] text-coffee">
                  Add New Address
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="Label (Home, Studio)"
                    aria-label="Address label"
                    className="px-3 py-2.5 bg-cream-soft border border-espresso/20 text-xs focus:outline-none focus:border-espresso"
                  />
                  <input
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="City"
                    aria-label="City"
                    className="px-3 py-2.5 bg-cream-soft border border-espresso/20 text-xs focus:outline-none focus:border-espresso"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    value={newStreet}
                    onChange={(e) => setNewStreet(e.target.value)}
                    placeholder="Street address"
                    aria-label="Street address"
                    className="sm:col-span-2 px-3 py-2.5 bg-cream-soft border border-espresso/20 text-xs focus:outline-none focus:border-espresso"
                  />
                  <input
                    value={newPostcode}
                    onChange={(e) => setNewPostcode(e.target.value)}
                    placeholder="Postcode"
                    aria-label="Postcode"
                    className="px-3 py-2.5 bg-cream-soft border border-espresso/20 text-xs focus:outline-none focus:border-espresso"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 border border-espresso text-xs uppercase tracking-[0.16em] font-semibold hover:bg-sand/60 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Address</span>
                </button>
              </form>
            </div>
          </div>

          {/* Favourite Products */}
          <div className="lg:col-span-6">
            <div className="pt-6 border-t border-espresso/20 space-y-5">
              <h2 className="font-editorial text-3xl text-espresso flex items-center gap-2">
                <Heart className="w-5 h-5 text-coffee" aria-hidden="true" />
                <span>Saved Favourites</span>
              </h2>
              {!user.favouriteProducts || user.favouriteProducts.length === 0 ? (
                <div className="py-8 text-sm text-espresso-ink/75 border-y border-espresso/12">
                  Save your preferred pours from any product page for quick
                  re-ordering.
                </div>
              ) : (
                <div className="divide-y divide-espresso/15 border-y border-espresso/15">
                  {user.favouriteProducts.map((fav) => (
                    <Link
                      key={fav._id}
                      href={`/menu/${fav.slug}`}
                      className="flex items-center gap-4 py-4 group"
                    >
                      <div className="relative w-16 h-20 bg-sand/60 shrink-0 overflow-hidden border border-espresso/12">
                        <Image
                          src={fav.image}
                          alt={fav.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-coffee">
                          {fav.categoryName}
                        </p>
                        <h3 className="font-editorial text-xl text-espresso group-hover:text-coffee transition-colors truncate">
                          {fav.name}
                        </h3>
                        <p className="text-xs font-medium text-espresso mt-1 tabular-nums">
                          {formatCurrency(fav.price)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
