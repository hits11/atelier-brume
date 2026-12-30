"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowRight, Plus, Check, MapPin } from "lucide-react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { ProductDTO, LocationDTO, BlogPostDTO } from "@/types";
import { useCart } from "@/context/CartContext";
import { formatCurrency, cn } from "@/lib/utils";
import { RoastCurveNav, ROAST_STAGES } from "@/components/home/RoastCurveNav";

interface HomeExperienceProps {
  signatureProducts: ProductDTO[];
  locations: LocationDTO[];
  posts: BlogPostDTO[];
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

const STAGE_COLORS: RGB[] = [
  { r: 169, g: 173, b: 139 }, // 01 Green #A9AD8B
  { r: 233, g: 223, b: 208 }, // 02 Yellowing #E9DFD0
  { r: 245, g: 240, b: 232 }, // 03 First Crack #F5F0E8
  { r: 111, g: 66, b: 45 }, // 04 Roasted #6F422D
  { r: 33, g: 23, b: 17 }, // 05 Cup #211711
];

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function relativeLuminance({ r, g, b }: RGB): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function interpolateStageColor(progress: number): {
  bg: string;
  isDark: boolean;
} {
  const clamped = Math.max(0, Math.min(1, progress));
  const scaled = clamped * (STAGE_COLORS.length - 1);
  const idx = Math.min(STAGE_COLORS.length - 2, Math.floor(scaled));
  const localT = scaled - idx;
  const c1 = STAGE_COLORS[idx];
  const c2 = STAGE_COLORS[idx + 1];

  const rgb: RGB = {
    r: lerp(c1.r, c2.r, localT),
    g: lerp(c1.g, c2.g, localT),
    b: lerp(c1.b, c2.b, localT),
  };

  return {
    bg: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    // Switch ink at perceptual luminance threshold so WCAG AA contrast holds across every scroll frame
    isDark: relativeLuminance(rgb) < 0.19,
  };
}

export function HomeExperience({
  signatureProducts,
  locations,
  posts,
}: HomeExperienceProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const curvePathRef = useRef<SVGPathElement>(null);
  const mobileBarRef = useRef<HTMLDivElement>(null);
  const firstCrackRef = useRef<HTMLElement>(null);

  const [activeStage, setActiveStage] = useState(0);
  const [isDarkStage, setIsDarkStage] = useState(false);
  const [selectedProductIdx, setSelectedProductIdx] = useState(0);
  const [addedId, setAddedId] = useState<string | null>(null);

  const { addToCart } = useCart();

  const displayedPours = signatureProducts.slice(0, 6);
  const activePour = displayedPours[selectedProductIdx] || displayedPours[0];

  function jumpToStage(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }

  function handleQuickAdd(product: ProductDTO) {
    addToCart(product);
    setAddedId(product._id);
    setTimeout(() => {
      setAddedId((prev) => (prev === product._id ? null : prev));
    }, 1400);
  }

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const path = curvePathRef.current;
    let totalLength = 0;
    if (path) {
      totalLength = path.getTotalLength();
      path.style.strokeDasharray = `${totalLength}`;
      path.style.strokeDashoffset = `${totalLength}`;
    }

    const reduced = prefersReducedMotion();

    const updateVisualProgress = (progress: number) => {
      const { bg, isDark } = interpolateStageColor(progress);
      root.style.backgroundColor = bg;
      root.style.color = isDark ? "#F5F0E8" : "#241B16";
      setIsDarkStage(isDark);

      if (path && totalLength > 0) {
        path.style.strokeDashoffset = `${totalLength * (1 - progress)}`;
      }
      if (mobileBarRef.current) {
        mobileBarRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    // Initialize Stage 1 colors
    updateVisualProgress(0);

    const stageElements = ROAST_STAGES.map((s) =>
      document.getElementById(s.id)
    ).filter(Boolean) as HTMLElement[];

    // Track active stage via IntersectionObserver (lightweight on mobile & desktop)
    const stageObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = ROAST_STAGES.findIndex((s) => s.id === entry.target.id);
            if (idx !== -1) setActiveStage(idx);
          }
        });
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.01 }
    );
    stageElements.forEach((el) => stageObserver.observe(el));

    if (reduced) {
      // Static scroll listener for color interpolation without kinetic motion
      const onStaticScroll = () => {
        const maxScroll = Math.max(
          1,
          root.scrollHeight - window.innerHeight
        );
        const progress = Math.max(
          0,
          Math.min(1, window.scrollY / maxScroll)
        );
        updateVisualProgress(progress);
      };
      window.addEventListener("scroll", onStaticScroll, { passive: true });
      return () => {
        window.removeEventListener("scroll", onStaticScroll);
        stageObserver.disconnect();
      };
    }

    const ctx = gsap.context(() => {
      // Overall Roast curve & background color scrub across the 5 stages
      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.2,
        onUpdate: (self) => {
          updateVisualProgress(self.progress);
        },
      });

      // THE ONE BOLD ANIMATION: Stage 03 "First Crack" sharp typographic snap
      if (firstCrackRef.current) {
        const crackTl = gsap.timeline({
          scrollTrigger: {
            trigger: firstCrackRef.current,
            start: "top 68%",
            once: true,
          },
        });
        crackTl
          .fromTo(
            ".crack-word-left",
            { xPercent: -8, opacity: 0.15 },
            { xPercent: 0, opacity: 1, duration: 0.42, ease: "power4.out" }
          )
          .fromTo(
            ".crack-word-right",
            { xPercent: 8, opacity: 0.15 },
            { xPercent: 0, opacity: 1, duration: 0.42, ease: "power4.out" },
            "<"
          )
          .fromTo(
            ".crack-seam",
            { scaleX: 0 },
            { scaleX: 1, duration: 0.35, ease: "expo.out" },
            "-=0.25"
          );
      }
    }, rootRef);

    return () => {
      stageObserver.disconnect();
      ctx.revert();
    };
  }, []);

  const lineClass = isDarkStage ? "border-cream/20" : "border-espresso/20";
  const mutedClass = isDarkStage ? "text-cream/80" : "text-espresso-ink/80";

  return (
    <div
      ref={rootRef}
      className="relative transition-colors duration-200"
      style={{ backgroundColor: "#A9AD8B", color: "#241B16" }}
    >
      <RoastCurveNav
        activeStage={activeStage}
        progressRef={curvePathRef}
        mobileBarRef={mobileBarRef}
        isDarkStage={isDarkStage}
        onJumpTo={jumpToStage}
      />

      {/* =====================================================================
          STAGE 01 — GREEN: ORIGIN & FARM (#A9AD8B)
      ====================================================================== */}
      <section
        id="stage-green"
        aria-labelledby="stage-green-heading"
        className="min-h-[100svh] pt-32 sm:pt-36 lg:pt-32 pb-16 md:pb-24 flex flex-col justify-between"
      >
        <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-6 md:px-10 lg:pr-36">
          {/* Index Rule */}
          <div
            className={cn(
              "flex flex-wrap items-center justify-between gap-4 pb-4 border-b text-[11px] uppercase tracking-[0.24em]",
              lineClass
            )}
          >
            <span>01 / Green — Origin &amp; Harvest</span>
            <button
              type="button"
              onClick={() => jumpToStage("stage-cup")}
              className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-4 hover:opacity-75 transition-opacity"
            >
              <span>Skip Story · Go to Menu</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Asymmetric 12-Col Hero Spread */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-10 md:pt-14 items-end">
            <div className="lg:col-span-7 space-y-7">
              <p className="text-xs uppercase tracking-[0.26em] font-medium">
                Atelier Brume · Roastery &amp; Slow Bar
              </p>

              <h1
                id="stage-green-heading"
                className="font-editorial text-[clamp(2.85rem,7vw,6.25rem)] font-normal tracking-[-0.03em] leading-[0.94]"
              >
                One green seed,
                <span className="block italic font-light">
                  followed to the cup.
                </span>
              </h1>

              <p className={cn("text-base md:text-lg max-w-xl leading-relaxed", mutedClass)}>
                Every pour begins as dense, pale-green parchment dried on high
                terraces. We roast small lots to order and serve them slow.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/order"
                  className="px-7 py-4 bg-espresso text-cream text-xs uppercase tracking-[0.22em] font-semibold hover:bg-roasted transition-colors"
                >
                  Order Now
                </Link>
                <Link
                  href="/reservations"
                  className="px-7 py-4 border border-espresso text-espresso-ink text-xs uppercase tracking-[0.22em] font-semibold hover:bg-espresso/10 transition-colors"
                >
                  Reserve a Seat
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              {/* ASSET SLOT 01: Replace with real macro photo of raw green coffee beans (1200x1500, 4:5) */}
              <figure className="space-y-2.5">
                <div className="relative aspect-[4/5] w-full overflow-hidden border border-espresso/20 bg-sand">
                  <Image
                    src="/images/origins-harvest.jpg"
                    alt="Coffee cherries and green parchment harvest drying in mountain air"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 38vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className={cn("text-[11px] leading-snug", mutedClass)}>
                  Photo slot (1200×1500): Raw pale-green unroasted beans on
                  linen, soft daylight.
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          STAGE 02 — YELLOWING: DRYING & FIRST HEAT (#E9DFD0)
      ====================================================================== */}
      <section
        id="stage-yellowing"
        aria-labelledby="stage-yellowing-heading"
        className="py-20 md:py-32"
      >
        <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-6 md:px-10 lg:pr-36">
          <div
            className={cn(
              "flex items-center justify-between pb-4 border-b text-[11px] uppercase tracking-[0.24em]",
              lineClass
            )}
          >
            <span>02 / Yellowing — Drying &amp; First Heat</span>
            <span>Endothermic Phase</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pt-12 md:pt-16 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              {/* ASSET SLOT 02: Replace with photo or 10s muted video loop of beans turning straw-gold in roaster trier (1600x1000, 16:10) */}
              <figure className="space-y-2.5">
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-espresso/20 bg-cream">
                  <Image
                    src="/images/process-brewing.jpg"
                    alt="Warm heat and precision preparation at Atelier Brume"
                    fill
                    sizes="(max-width: 1024px) 100vw, 46vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className={cn("text-[11px] leading-snug", mutedClass)}>
                  Photo / 10s muted video slot (1600×1000): Beans turning
                  straw-gold inside the drum trier.
                </figcaption>
              </figure>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 space-y-6 lg:pl-6">
              <h2
                id="stage-yellowing-heading"
                className="font-editorial text-[clamp(2.25rem,5vw,4.5rem)] font-normal tracking-[-0.025em] leading-[0.98]"
              >
                Moisture leaves.
                <span className="block italic font-light">
                  Straw turns to warm grain.
                </span>
              </h2>
              <p className={cn("text-base md:text-lg max-w-lg leading-relaxed", mutedClass)}>
                Inside the warm drum, residual water escapes as steam. The
                seed swells, sheds its thin silverskin, and shifts from grassy
                green to toasted hay before Maillard browning begins.
              </p>
              <dl className={cn("grid grid-cols-2 gap-6 pt-5 border-t text-xs", lineClass)}>
                <div>
                  <dt className="uppercase tracking-[0.2em] opacity-75">
                    Color Shift
                  </dt>
                  <dd className="font-editorial text-xl mt-1">
                    Sage to Pale Sand
                  </dd>
                </div>
                <div>
                  <dt className="uppercase tracking-[0.2em] opacity-75">
                    Aroma
                  </dt>
                  <dd className="font-editorial text-xl mt-1">
                    Warm Bread &amp; Hay
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          STAGE 03 — FIRST CRACK: THE ONE BOLD ANIMATION (#F5F0E8)
      ====================================================================== */}
      <section
        id="stage-first-crack"
        ref={firstCrackRef}
        aria-labelledby="stage-crack-heading"
        className="py-24 md:py-40 overflow-hidden"
      >
        <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-6 md:px-10 lg:pr-36 space-y-10 md:space-y-14">
          <div
            className={cn(
              "flex items-center justify-between pb-4 border-b text-[11px] uppercase tracking-[0.24em]",
              lineClass
            )}
          >
            <span>03 / First Crack</span>
            <span>The Audible Fracture</span>
          </div>

          {/* Sharp Typographic Moment */}
          <div className="py-6 md:py-10">
            <h2
              id="stage-crack-heading"
              className="font-editorial text-[clamp(3rem,12vw,11rem)] font-normal tracking-[-0.04em] leading-[0.86] uppercase"
            >
              <span className="crack-word-left block will-change-transform">
                First
              </span>
              <span
                aria-hidden="true"
                className="crack-seam block h-[2px] w-full bg-caramel my-3 md:my-5 origin-left will-change-transform"
              />
              <span className="crack-word-right block text-right italic font-light will-change-transform">
                Crack
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <p className={cn("text-base md:text-lg leading-relaxed", mutedClass)}>
                Built-up vapour fractures the cell wall with a sharp audible
                snap. The crease opens, the roast turns exothermic, and sugar
                browning accelerates in seconds.
              </p>
            </div>
            <div className="lg:col-span-7 lg:pl-10">
              {/* ASSET SLOT 03: Replace with macro photo of bean seam expanding at first crack (1200x800, 3:2) */}
              <figure className="space-y-2">
                <div className="relative aspect-[3/2] w-full overflow-hidden border border-espresso/20 bg-sand">
                  <Image
                    src="/images/cinematic-ritual.jpg"
                    alt="Coffee beans mid-development showing open center seams"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className={cn("text-[11px] leading-snug", mutedClass)}>
                  Photo slot (1200×800): Macro detail of cracking chaff and
                  expanding center seam.
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          STAGE 04 — ROASTED: PROFILE & CRAFT (#6F422D)
      ====================================================================== */}
      <section
        id="stage-roasted"
        aria-labelledby="stage-roasted-heading"
        className="py-20 md:py-32"
      >
        <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-6 md:px-10 lg:pr-36">
          <div
            className={cn(
              "flex items-center justify-between pb-4 border-b text-[11px] uppercase tracking-[0.24em]",
              lineClass
            )}
          >
            <span>04 / Roasted — Profile &amp; Craft</span>
            <span>Development Window</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pt-12 md:pt-16 items-start">
            <div className="lg:col-span-7 space-y-8">
              <h2
                id="stage-roasted-heading"
                className="font-editorial text-[clamp(2.5rem,5.5vw,5rem)] font-normal tracking-[-0.03em] leading-[0.96]"
              >
                Caramelised sweetness,
                <span className="block italic font-light">
                  dropped before smoke.
                </span>
              </h2>

              <p className={cn("text-base md:text-lg max-w-xl leading-relaxed", mutedClass)}>
                We pull each batch onto the cooling tray while origin clarity
                is still intact—balancing cocoa body and bright fruit without
                char.
              </p>

              <div className={cn("border-t divide-y", lineClass)}>
                {[
                  {
                    label: "Drum Discipline",
                    detail:
                      "Small-batch convective and conductive balance tailored to bean density.",
                  },
                  {
                    label: "Degassing Rest",
                    detail:
                      "Every lot rests cleanly before hitting the grinder so extraction stays sweet.",
                  },
                  {
                    label: "Brew Calibration",
                    detail:
                      "Dialed daily at the slow bar for espresso, filter pour-over, and cold extraction.",
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6"
                  >
                    <span className="sm:col-span-4 text-xs uppercase tracking-[0.2em] font-semibold">
                      {row.label}
                    </span>
                    <span className={cn("sm:col-span-8 text-sm leading-relaxed", mutedClass)}>
                      {row.detail}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/our-process"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] font-semibold border-b border-current pb-1 hover:opacity-75 transition-opacity"
                >
                  <span>Explore Our Process</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/coffee-origins"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] font-semibold border-b border-current pb-1 hover:opacity-75 transition-opacity"
                >
                  <span>Explore Origins</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              {/* ASSET SLOT 04: Replace with portrait photo of roasted whole beans in cooling tray (1200x1600, 3:4) */}
              <figure className="space-y-2.5">
                <div className="relative aspect-[3/4] w-full overflow-hidden border border-cream/20 bg-espresso">
                  <Image
                    src="/images/brand-atelier.jpg"
                    alt="Warm architectural bar and freshly roasted espresso craft"
                    fill
                    sizes="(max-width: 1024px) 100vw, 38vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className={cn("text-[11px] leading-snug", mutedClass)}>
                  Photo slot (1200×1600): Freshly dropped medium-brown beans
                  cooling in brass tray.
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          STAGE 05 — CUP: SIGNATURE DRINKS & ORDER NOW (#211711)
      ====================================================================== */}
      <section
        id="stage-cup"
        aria-labelledby="stage-cup-heading"
        className="py-20 md:py-32"
      >
        <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-6 md:px-10 lg:pr-36 space-y-20">
          <div>
            <div
              className={cn(
                "flex flex-wrap items-center justify-between gap-4 pb-4 border-b text-[11px] uppercase tracking-[0.24em]",
                lineClass
              )}
            >
              <span>05 / The Cup — Signature Drinks</span>
              <Link
                href="/menu"
                className="inline-flex items-center gap-1.5 font-semibold hover:opacity-75 transition-opacity"
              >
                <span>Full Menu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pt-12 items-start">
              {/* Left Sticky Cup Preview + Primary CTAs */}
              <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-7">
                <div className="space-y-4">
                  <h2
                    id="stage-cup-heading"
                    className="font-editorial text-[clamp(2.5rem,5vw,4.5rem)] font-normal tracking-[-0.03em] leading-[0.96]"
                  >
                    In the cup.
                    <span className="block italic font-light">
                      Poured to order.
                    </span>
                  </h2>
                  <p className={cn("text-sm md:text-base leading-relaxed max-w-md", mutedClass)}>
                    Select a signature pour to inspect tasting notes or add
                    directly to your pickup bag.
                  </p>
                </div>

                {/* ASSET SLOT 05: Live Signature Drink Preview (900x1125, 4:5) */}
                {activePour && (
                  <div className="space-y-3">
                    <Link
                      href={`/menu/${activePour.slug}`}
                      className="block relative aspect-[4/5] max-w-sm overflow-hidden border border-cream/20 bg-espresso-deep"
                    >
                      <Image
                        src={activePour.image}
                        alt={activePour.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 384px"
                        className="object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                    </Link>
                    <p className="text-[11px] text-cream/70">
                      Photo slot (1600×1066 / 4:5): Overhead espresso extraction
                      into stoneware on travertine.
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/order"
                    className="px-7 py-4 bg-cream text-espresso text-xs uppercase tracking-[0.22em] font-semibold hover:bg-caramel hover:text-espresso transition-colors"
                  >
                    Order Now
                  </Link>
                  <Link
                    href="/reservations"
                    className="px-7 py-4 border border-cream/40 text-cream text-xs uppercase tracking-[0.22em] font-semibold hover:border-cream transition-colors"
                  >
                    Reserve Slow Bar
                  </Link>
                </div>
              </div>

              {/* Right Hairline Signature Pours Index (No identical rounded cards) */}
              <div className="lg:col-span-7">
                <div className="border-t border-cream/20 divide-y divide-cream/15">
                  {displayedPours.map((product, idx) => {
                    const selected = idx === selectedProductIdx;
                    const justAdded = addedId === product._id;
                    return (
                      <div
                        key={product._id}
                        onMouseEnter={() => setSelectedProductIdx(idx)}
                        className={cn(
                          "py-6 transition-colors",
                          selected ? "bg-cream/[0.04]" : ""
                        )}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 px-2 sm:px-3">
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-caramel-light">
                              <span className="tabular-nums">
                                0{idx + 1}
                              </span>
                              <span>·</span>
                              <span>{product.categoryName}</span>
                              {product.origin && (
                                <>
                                  <span>·</span>
                                  <span className="truncate">{product.origin}</span>
                                </>
                              )}
                            </div>

                            <Link
                              href={`/menu/${product.slug}`}
                              onFocus={() => setSelectedProductIdx(idx)}
                              className="block font-editorial text-2xl sm:text-3xl text-cream hover:text-caramel-light transition-colors"
                            >
                              {product.name}
                            </Link>

                            <p className="text-xs sm:text-sm text-cream/75 max-w-xl leading-relaxed">
                              {product.shortDescription}
                            </p>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0">
                            <span className="font-editorial text-xl tabular-nums text-cream">
                              {formatCurrency(product.price)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuickAdd(product)}
                              aria-label={`Add ${product.name} to bag`}
                              className={cn(
                                "inline-flex items-center gap-1.5 px-4 py-2.5 text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors",
                                justAdded
                                  ? "bg-caramel text-espresso"
                                  : "border border-cream/35 text-cream hover:bg-cream hover:text-espresso"
                              )}
                            >
                              {justAdded ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Added</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>Add</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-8 flex flex-wrap items-center justify-between gap-4 border-t border-cream/20 mt-2">
                  <span className="text-xs text-cream/75">
                    Customise size, temperature, and milk on every pour.
                  </span>
                  <Link
                    href="/menu"
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] font-semibold text-cream hover:text-caramel-light transition-colors"
                  >
                    <span>Explore Complete Menu</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* =================================================================
              ATELIERS & JOURNAL DIRECTORY (RESTRAINED ARCHITECTURAL INDEX)
          ================================================================== */}
          <div className="pt-14 border-t border-cream/20 grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Demo Locations Index */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-baseline justify-between">
                <p className="text-[11px] uppercase tracking-[0.24em] text-caramel-light">
                  Slow Bars (Demo Locations)
                </p>
                <Link
                  href="/locations"
                  className="text-[11px] uppercase tracking-[0.2em] text-cream/85 hover:text-white underline underline-offset-4"
                >
                  All Bars
                </Link>
              </div>
              <div className="border-t border-cream/15 divide-y divide-cream/15">
                {locations.slice(0, 3).map((loc) => (
                  <Link
                    key={loc._id}
                    href={`/locations/${loc.slug}`}
                    className="py-4 flex items-start justify-between gap-4 group"
                  >
                    <div>
                      <h3 className="font-editorial text-2xl text-cream group-hover:text-caramel-light transition-colors">
                        {loc.name}
                      </h3>
                      <p className="text-xs text-cream/75 mt-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-caramel-light" />
                        <span>{loc.address}</span>
                      </p>
                    </div>
                    <span className="text-[11px] uppercase tracking-[0.18em] text-cream/75 shrink-0 pt-1">
                      {loc.city}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Journal Notes Index */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-baseline justify-between">
                <p className="text-[11px] uppercase tracking-[0.24em] text-caramel-light">
                  The Journal
                </p>
                <Link
                  href="/journal"
                  className="text-[11px] uppercase tracking-[0.2em] text-cream/85 hover:text-white underline underline-offset-4"
                >
                  All Essays
                </Link>
              </div>
              <div className="border-t border-cream/15 divide-y divide-cream/15">
                {posts.slice(0, 3).map((post) => (
                  <Link
                    key={post._id}
                    href={`/journal/${post.slug}`}
                    className="py-4 flex items-baseline justify-between gap-4 group"
                  >
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.22em] text-caramel-light block mb-1">
                        {post.category} · {post.readTimeMinutes} min read
                      </span>
                      <h3 className="font-editorial text-2xl text-cream group-hover:text-caramel-light transition-colors">
                        {post.title}
                      </h3>
                    </div>
                    <ArrowRight className="w-4 h-4 text-cream/70 group-hover:text-caramel-light shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
