"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  ArrowLeft,
  Check,
  ArrowRight,
} from "lucide-react";
import { ProductDTO, ReviewDTO } from "@/types";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { ProductCard } from "@/components/ui/ProductCard";
import { formatCurrency, cn } from "@/lib/utils";

interface ProductDetailClientProps {
  product: ProductDTO;
  related: ProductDTO[];
  initialReviews: ReviewDTO[];
}

export function ProductDetailClient({
  product,
  related,
  initialReviews,
}: ProductDetailClientProps) {
  const { addToCart, setIsDrawerOpen } = useCart();
  const { user, toggleFavourite } = useAuth();

  const [selectedSize, setSelectedSize] = useState(
    product.sizes[0]?.name || "Regular"
  );
  const [selectedTemp, setSelectedTemp] = useState<"Hot" | "Iced">(
    product.temperatureOptions[0] || "Hot"
  );
  const [selectedMilk, setSelectedMilk] = useState(
    product.milkChoices[0]?.name || "Whole Organic"
  );
  const [extraShots, setExtraShots] = useState(0);
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [justAdded, setJustAdded] = useState(false);

  const [reviews, setReviews] = useState<ReviewDTO[]>(initialReviews);
  const [revName, setRevName] = useState(user?.name || "");
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revStatus, setRevStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [revFeedback, setRevFeedback] = useState("");

  const isFav = useMemo(() => {
    if (!user?.favouriteProducts) return false;
    return user.favouriteProducts.some((p) => p._id === product._id);
  }, [user, product._id]);

  const liveUnitPrice = useMemo(() => {
    const sizeDelta =
      product.sizes.find((s) => s.name === selectedSize)?.priceDelta || 0;
    const milkDelta =
      product.milkChoices.find((m) => m.name === selectedMilk)?.priceDelta || 0;
    const shotDelta = extraShots * (product.extraEspressoShotPrice || 0);
    const toppingDelta = selectedToppings.reduce((sum, name) => {
      const found = product.additionalToppings.find((t) => t.name === name);
      return sum + (found?.priceDelta || 0);
    }, 0);
    return product.price + sizeDelta + milkDelta + shotDelta + toppingDelta;
  }, [product, selectedSize, selectedMilk, extraShots, selectedToppings]);

  function toggleTopping(name: string) {
    setSelectedToppings((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]
    );
  }

  function handleAdd() {
    addToCart(product, {
      size: selectedSize,
      temperature: selectedTemp,
      milk: selectedMilk,
      extraShots,
      toppings: selectedToppings,
      quantity,
      notes: notes.trim() || undefined,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2500);
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRevStatus("submitting");
    setRevFeedback("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: revName || user?.name || "Guest",
          productId: product._id,
          rating: revRating,
          title: revTitle,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRevStatus("error");
        setRevFeedback(data.error || "Could not submit review.");
        return;
      }
      setReviews((prev) => [data.review, ...prev]);
      setRevTitle("");
      setRevComment("");
      setRevStatus("success");
      setRevFeedback("Thank you for sharing your tasting notes.");
    } catch {
      setRevStatus("error");
      setRevFeedback("Network error while submitting your review.");
    }
  }

  return (
    <div className="bg-cream pt-24 md:pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10">
        {/* Breadcrumb */}
        <Link
          href="/menu"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-coffee hover:text-espresso mb-8 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Menu</span>
        </Link>

        {/* Product Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Photography Column */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/5] bg-sand/60 overflow-hidden border border-espresso/15 lg:sticky lg:top-28">
              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
              {product.isSignature && (
                <span className="absolute top-4 left-4 bg-espresso text-cream text-[10px] uppercase tracking-[0.22em] px-3 py-1.5">
                  Signature Selection
                </span>
              )}
            </div>
          </div>

          {/* Customisation & Details Column */}
          <div className="lg:col-span-6 space-y-8">
            <div className="border-b border-espresso/15 pb-6">
              <div className="flex items-center justify-between gap-4">
                <p className="text-[11px] uppercase tracking-[0.24em] text-coffee font-medium">
                  {product.categoryName}
                  {product.origin ? ` · ${product.origin}` : ""}
                </p>
                {user && (
                  <button
                    type="button"
                    onClick={() => toggleFavourite(product._id)}
                    aria-pressed={isFav}
                    aria-label={isFav ? "Remove from saved items" : "Save item"}
                    className={cn(
                      "inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] px-3 py-1.5 border transition-colors",
                      isFav
                        ? "border-espresso bg-espresso text-cream"
                        : "border-espresso/25 text-espresso hover:border-espresso"
                    )}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${isFav ? "fill-current" : ""}`}
                    />
                    <span>{isFav ? "Saved" : "Save"}</span>
                  </button>
                )}
              </div>

              <h1 className="font-editorial text-[clamp(2.25rem,4.5vw,3.75rem)] text-espresso tracking-[-0.025em] mt-3 leading-[1.0] font-normal">
                {product.name}
              </h1>

              <p className="font-editorial text-3xl text-espresso mt-4 tabular-nums">
                {formatCurrency(liveUnitPrice)}
              </p>

              <p className="text-sm md:text-base text-espresso-ink/80 leading-relaxed mt-4">
                {product.description}
              </p>

              {product.tastingNotes.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-5">
                  {product.tastingNotes.map((note) => (
                    <span
                      key={note}
                      className="px-3 py-1 border border-espresso/20 text-[11px] uppercase tracking-[0.16em] text-espresso-ink"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Size Selection */}
            {product.sizes.length > 0 && (
              <fieldset className="space-y-3">
                <legend className="text-[11px] uppercase tracking-[0.22em] font-semibold text-espresso">
                  Size
                </legend>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {product.sizes.map((size) => {
                    const active = selectedSize === size.name;
                    return (
                      <button
                        key={size.name}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedSize(size.name)}
                        className={cn(
                          "p-3.5 border text-left transition-colors",
                          active
                            ? "border-espresso bg-espresso text-cream"
                            : "border-espresso/20 bg-cream-soft text-espresso hover:border-espresso"
                        )}
                      >
                        <span className="block text-xs uppercase tracking-[0.16em] font-semibold">
                          {size.name}
                        </span>
                        <span
                          className={cn(
                            "block text-[11px] mt-0.5 tabular-nums",
                            active ? "text-cream/80" : "text-coffee"
                          )}
                        >
                          {size.volume}
                          {size.priceDelta > 0
                            ? ` (+${formatCurrency(size.priceDelta)})`
                            : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* Temperature Selection */}
            {product.temperatureOptions.length > 0 && (
              <fieldset className="space-y-3">
                <legend className="text-[11px] uppercase tracking-[0.22em] font-semibold text-espresso">
                  Preparation
                </legend>
                <div className="flex flex-wrap gap-3">
                  {product.temperatureOptions.map((temp) => {
                    const active = selectedTemp === temp;
                    return (
                      <button
                        key={temp}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedTemp(temp)}
                        className={cn(
                          "px-6 py-3 border text-xs uppercase tracking-[0.18em] font-medium transition-colors",
                          active
                            ? "border-espresso bg-espresso text-cream"
                            : "border-espresso/20 bg-cream-soft text-espresso hover:border-espresso"
                        )}
                      >
                        {temp}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* Milk Selection */}
            {product.milkChoices.length > 0 && (
              <fieldset className="space-y-3">
                <legend className="text-[11px] uppercase tracking-[0.22em] font-semibold text-espresso">
                  Milk &amp; Base
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {product.milkChoices.map((milk) => {
                    const active = selectedMilk === milk.name;
                    return (
                      <button
                        key={milk.name}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedMilk(milk.name)}
                        className={cn(
                          "px-4 py-3 border text-left text-xs transition-colors flex items-center justify-between",
                          active
                            ? "border-espresso bg-espresso text-cream"
                            : "border-espresso/20 bg-cream-soft text-espresso hover:border-espresso"
                        )}
                      >
                        <span>{milk.name}</span>
                        {milk.priceDelta > 0 && (
                          <span
                            className={cn(
                              "tabular-nums",
                              active ? "text-cream/85" : "text-coffee"
                            )}
                          >
                            +{formatCurrency(milk.priceDelta)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* Extra Espresso Shots */}
            {product.extraEspressoShotPrice > 0 && (
              <div className="flex items-center justify-between py-4 border-y border-espresso/15">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-espresso block">
                    Additional Espresso Shots
                  </span>
                  <span className="text-xs text-coffee tabular-nums">
                    +{formatCurrency(product.extraEspressoShotPrice)} per shot
                  </span>
                </div>
                <div className="inline-flex items-center border border-espresso/25 bg-cream-soft">
                  <button
                    type="button"
                    onClick={() => setExtraShots(Math.max(0, extraShots - 1))}
                    aria-label="Remove extra shot"
                    className="px-3.5 py-2.5 hover:bg-sand/60 transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-xs font-semibold tabular-nums">
                    {extraShots}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setExtraShots(
                        Math.min(product.maxExtraShots || 3, extraShots + 1)
                      )
                    }
                    aria-label="Add extra shot"
                    className="px-3.5 py-2.5 hover:bg-sand/60 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Additional Toppings */}
            {product.additionalToppings.length > 0 && (
              <fieldset className="space-y-3">
                <legend className="text-[11px] uppercase tracking-[0.22em] font-semibold text-espresso">
                  Botanicals &amp; Finishes
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {product.additionalToppings.map((topping) => {
                    const checked = selectedToppings.includes(topping.name);
                    return (
                      <button
                        key={topping.name}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleTopping(topping.name)}
                        className={cn(
                          "px-4 py-3 border text-left text-xs flex items-center justify-between transition-colors",
                          checked
                            ? "border-espresso bg-sand/70 text-espresso font-medium"
                            : "border-espresso/20 bg-cream-soft text-espresso hover:border-espresso"
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={cn(
                              "w-4 h-4 border flex items-center justify-center shrink-0",
                              checked
                                ? "bg-espresso border-espresso text-cream"
                                : "border-espresso/35"
                            )}
                          >
                            {checked && <Check className="w-3 h-3" />}
                          </span>
                          <span>{topping.name}</span>
                        </span>
                        <span className="text-coffee tabular-nums">
                          +{formatCurrency(topping.priceDelta)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* Barista Note */}
            <div>
              <label
                htmlFor="barista-note"
                className="text-[11px] uppercase tracking-[0.22em] font-semibold text-espresso block mb-2"
              >
                Barista Note (Optional)
              </label>
              <input
                id="barista-note"
                type="text"
                maxLength={140}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Extra hot, light ice, half sweetness..."
                className="w-full px-4 py-3 bg-cream-soft border border-espresso/20 text-sm text-espresso placeholder:text-espresso-ink/50 focus:outline-none focus:border-espresso"
              />
            </div>

            {/* Quantity + Add to Cart CTA */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="inline-flex items-center justify-between border border-espresso/25 bg-cream-soft sm:w-36">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    aria-label="Decrease quantity"
                    className="px-4 py-4 hover:bg-sand/60 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(20, quantity + 1))}
                    aria-label="Increase quantity"
                    className="px-4 py-4 hover:bg-sand/60 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className={cn(
                    "flex-1 py-4 px-8 text-xs uppercase tracking-[0.22em] font-semibold transition-colors inline-flex items-center justify-center gap-3",
                    justAdded
                      ? "bg-roasted text-cream"
                      : "bg-espresso text-cream hover:bg-coffee"
                  )}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>
                        Added to Bag — {formatCurrency(liveUnitPrice * quantity)}
                      </span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>
                        Add to Bag — {formatCurrency(liveUnitPrice * quantity)}
                      </span>
                    </>
                  )}
                </button>
              </div>

              {justAdded && (
                <div
                  role="status"
                  className="flex items-center justify-between px-4 py-2.5 bg-sand/70 border border-espresso/15 text-xs text-espresso"
                >
                  <span>Selection added to your bag.</span>
                  <button
                    type="button"
                    onClick={() => setIsDrawerOpen(true)}
                    className="font-semibold uppercase tracking-[0.18em] underline underline-offset-4 inline-flex items-center gap-1"
                  >
                    <span>Open Bag</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            {/* Ingredients & Provenance */}
            <div className="pt-6 border-t border-espresso/15 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-espresso-ink/80">
              <div>
                <h2 className="uppercase tracking-[0.2em] text-coffee font-semibold mb-2">
                  Ingredients &amp; Specs
                </h2>
                <p>
                  {product.ingredients.join(", ") || "Specialty Arabica, Water"}
                </p>
                {product.roastLevel && (
                  <p className="mt-1">Roast Profile: {product.roastLevel}</p>
                )}
                {product.calories !== undefined && (
                  <p className="mt-1">Approx. {product.calories} kcal</p>
                )}
              </div>
              <div>
                <h2 className="uppercase tracking-[0.2em] text-coffee font-semibold mb-2">
                  Allergens
                </h2>
                <p>
                  {product.allergens.length > 0
                    ? product.allergens.join(", ")
                    : "None declared. Prepared in a shared bar."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Guest Reviews */}
        <section className="mt-20 pt-14 border-t border-espresso/15">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.24em] text-coffee font-medium">
                Tasting Impressions
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-espresso">
                Guest Notes
              </h2>
              <form
                onSubmit={handleReviewSubmit}
                className="pt-6 border-t border-espresso/15 space-y-4"
              >
                <h3 className="font-editorial text-2xl text-espresso">
                  Leave a Note
                </h3>
                <div>
                  <label
                    htmlFor="rev-name"
                    className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1"
                  >
                    Your Name
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    required
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <label
                    htmlFor="rev-rating"
                    className="text-[11px] uppercase tracking-[0.18em] text-coffee"
                  >
                    Rating
                  </label>
                  <select
                    id="rev-rating"
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="px-3 py-2 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="rev-title"
                    className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1"
                  >
                    Headline
                  </label>
                  <input
                    id="rev-title"
                    type="text"
                    required
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                    placeholder="Headline"
                    className="w-full px-3.5 py-2.5 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rev-comment"
                    className="text-[11px] uppercase tracking-[0.18em] text-coffee block mb-1"
                  >
                    Tasting Note
                  </label>
                  <textarea
                    id="rev-comment"
                    required
                    rows={3}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Share your tasting experience..."
                    className="w-full px-3.5 py-2.5 bg-cream-soft border border-espresso/20 text-sm focus:outline-none focus:border-espresso"
                  />
                </div>
                <button
                  type="submit"
                  disabled={revStatus === "submitting"}
                  className="px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-coffee transition-colors disabled:opacity-50"
                >
                  {revStatus === "submitting" ? "Submitting..." : "Submit Note"}
                </button>
                {revFeedback && (
                  <p
                    role={revStatus === "error" ? "alert" : "status"}
                    className={cn(
                      "text-xs p-3 border",
                      revStatus === "error"
                        ? "border-red-300 bg-red-50 text-red-900"
                        : "border-espresso/20 bg-sand/60 text-espresso"
                    )}
                  >
                    {revFeedback}
                  </p>
                )}
              </form>
            </div>

            <div className="lg:col-span-7 border-t border-espresso/15 divide-y divide-espresso/12">
              {reviews.length === 0 ? (
                <p className="text-sm text-espresso-ink/70 py-8">
                  No guest notes recorded for {product.name} yet.
                </p>
              ) : (
                reviews.map((rev) => (
                  <article key={rev._id} className="py-6 space-y-2">
                    <div className="flex items-center justify-between">
                      <div
                        className="flex items-center gap-1 text-coffee"
                        aria-label={`${rev.rating} out of 5 stars`}
                      >
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="w-3.5 h-3.5 fill-current"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <span className="text-xs text-coffee font-medium">
                        {rev.authorName}
                      </span>
                    </div>
                    <h4 className="font-editorial text-2xl text-espresso">
                      {rev.title}
                    </h4>
                    <p className="text-sm text-espresso-ink/80 leading-relaxed">
                      {rev.comment}
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-espresso/15">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.24em] text-coffee mb-2">
                  Complementary Pairings
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl text-espresso">
                  You May Also Enjoy
                </h2>
              </div>
              <Link
                href="/menu"
                className="text-xs uppercase tracking-[0.2em] text-espresso border-b border-espresso pb-1 hover:text-coffee hover:border-coffee transition-colors"
              >
                Full Menu
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {related.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
