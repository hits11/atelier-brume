"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, Award, Gift, CheckCircle2 } from "lucide-react";
import { EditorialPageHeader } from "@/components/layout/EditorialPageHeader";
import { useAuth } from "@/context/AuthContext";

interface RewardItem {
  id: string;
  name: string;
  description: string;
  pointsCost: number;
  discountCodePrefix: string;
}

interface LoyaltyData {
  config: {
    pointsPerDollar: number;
    tiers: {
      ritualistMin: number;
      connoisseurMin: number;
      atelierReserveMin: number;
    };
    rewardsCatalog: RewardItem[];
  };
  member: {
    name: string;
    email: string;
    loyaltyPoints: number;
    lifetimePoints: number;
    loyaltyTier: string;
  } | null;
  transactions: Array<{
    _id: string;
    type: string;
    points: number;
    description: string;
    balanceAfter: number;
    createdAt: string;
  }>;
}

export default function LoyaltyPage() {
  const { refreshUser } = useAuth();
  const [data, setData] = useState<LoyaltyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [redeemedCode, setRedeemedCode] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [redeemingId, setRedeemingId] = useState("");

  async function loadLoyalty() {
    try {
      const res = await fetch("/api/loyalty", { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLoyalty();
  }, []);

  async function handleRedeem(rewardId: string) {
    setErrorMsg("");
    setRedeemedCode("");
    setRedeemingId(rewardId);
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rewardId }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Could not redeem reward.");
      } else {
        setRedeemedCode(json.couponCode);
        await loadLoyalty();
        await refreshUser();
      }
    } catch {
      setErrorMsg("Network error while redeeming reward.");
    } finally {
      setRedeemingId("");
    }
  }

  return (
    <div className="bg-cream min-h-screen">
      <EditorialPageHeader
        eyebrow="Atelier Privilege Program"
        title="Loyalty & Rewards"
        subtitle={`Earn ${
          data?.config.pointsPerDollar ?? 10
        } points per dollar spent across pickup orders and redeem single-use privilege codes.`}
      />

      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 py-12 md:py-16 space-y-14">
        {loading ? (
          <div className="space-y-8 animate-pulse">
            <div className="h-40 bg-sand/70 border border-espresso/10" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-52 bg-sand/60 border border-espresso/10" />
              ))}
            </div>
          </div>
        ) : data?.member ? (
          <div className="p-8 md:p-12 bg-espresso text-cream grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-caramel-light">
                Current Membership Tier
              </p>
              <h2 className="font-editorial text-4xl mt-1 flex items-center gap-3">
                <Award className="w-7 h-7 text-caramel-light" aria-hidden="true" />
                <span>{data.member.loyaltyTier}</span>
              </h2>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-caramel-light">
                Available Balance
              </p>
              <p className="font-editorial text-5xl mt-1 tabular-nums">
                {data.member.loyaltyPoints.toLocaleString()}{" "}
                <span className="text-lg text-cream/75">pts</span>
              </p>
            </div>
            <div className="text-sm text-cream/85 space-y-1">
              <p>Lifetime Points: {data.member.lifetimePoints}</p>
              <p className="text-xs text-caramel-light">
                Connoisseur: {data.config.tiers.connoisseurMin}+ pts · Atelier
                Reserve: {data.config.tiers.atelierReserveMin}+ pts
              </p>
            </div>
          </div>
        ) : (
          <div className="p-8 md:p-10 border-y border-espresso/20 bg-sand/55 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="font-editorial text-3xl text-espresso">
                Sign in to track points &amp; unlock rewards
              </h2>
              <p className="text-sm text-espresso-ink/80 mt-1">
                New members receive 100 welcome points upon registration.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/login"
                className="px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-coffee transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-6 py-3 border border-espresso text-xs uppercase tracking-[0.2em] font-semibold hover:bg-cream transition-colors"
              >
                Join Now
              </Link>
            </div>
          </div>
        )}

        {redeemedCode && (
          <div
            role="status"
            className="p-6 border border-emerald-700/30 bg-emerald-50 text-emerald-950 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2
                className="w-5 h-5 text-emerald-700 shrink-0"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold">
                Reward Unlocked. Use code{" "}
                <span className="font-mono bg-white px-2 py-0.5 border border-emerald-300">
                  {redeemedCode}
                </span>{" "}
                in your Shopping Bag or Checkout.
              </p>
            </div>
            <Link
              href="/cart"
              className="px-4 py-2 bg-espresso text-cream text-xs uppercase tracking-[0.16em] font-semibold"
            >
              Go to Bag
            </Link>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="p-4 border border-red-300 bg-red-50 text-xs text-red-900"
          >
            {errorMsg}
          </div>
        )}

        {/* Redeemable Rewards Catalog */}
        {!loading && (
          <section className="space-y-6">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-coffee font-medium">
              <Gift className="w-4 h-4 text-coffee" aria-hidden="true" />
              <span>Redeemable Privileges</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-espresso/15 pt-8">
              {data?.config.rewardsCatalog.map((reward) => {
                const canAfford =
                  (data.member?.loyaltyPoints ?? 0) >= reward.pointsCost;
                return (
                  <div
                    key={reward.id}
                    className="pb-6 border-b border-espresso/15 flex flex-col justify-between gap-6"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-coffee font-semibold mb-2">
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{reward.pointsCost} Points</span>
                      </span>
                      <h3 className="font-editorial text-3xl text-espresso">
                        {reward.name}
                      </h3>
                      <p className="text-sm text-espresso-ink/75 mt-2">
                        {reward.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={
                        !data.member || !canAfford || redeemingId === reward.id
                      }
                      onClick={() => handleRedeem(reward.id)}
                      className="w-full py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-coffee transition-colors disabled:opacity-45"
                    >
                      {!data.member
                        ? "Sign In to Redeem"
                        : redeemingId === reward.id
                        ? "Generating Code..."
                        : canAfford
                        ? "Redeem Privilege"
                        : `Need ${
                            reward.pointsCost - (data.member?.loyaltyPoints || 0)
                          } More Pts`}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Points History */}
        {data?.member && (
          <section className="space-y-4">
            <h2 className="font-editorial text-3xl text-espresso">
              Points Ledger
            </h2>
            <div className="border-y border-espresso/15 divide-y divide-espresso/12">
              {data.transactions.length === 0 ? (
                <p className="py-6 text-sm text-espresso-ink/70">
                  No point transactions recorded yet.
                </p>
              ) : (
                data.transactions.map((tx) => (
                  <div
                    key={tx._id}
                    className="py-4 flex items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <p className="font-medium text-espresso">
                        {tx.description}
                      </p>
                      <p className="text-xs text-coffee">
                        {new Date(tx.createdAt).toLocaleDateString()} · Balance:{" "}
                        {tx.balanceAfter} pts
                      </p>
                    </div>
                    <span
                      className={`font-semibold tabular-nums shrink-0 ${
                        tx.points >= 0 ? "text-emerald-900" : "text-coffee"
                      }`}
                    >
                      {tx.points >= 0 ? `+${tx.points}` : tx.points} pts
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
