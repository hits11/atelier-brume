"use client";

import React from "react";
import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RoastStageMeta {
  id: string;
  step: string;
  label: string;
}

export const ROAST_STAGES: RoastStageMeta[] = [
  { id: "stage-green", step: "01", label: "Green" },
  { id: "stage-yellowing", step: "02", label: "Yellowing" },
  { id: "stage-first-crack", step: "03", label: "First Crack" },
  { id: "stage-roasted", step: "04", label: "Roasted" },
  { id: "stage-cup", step: "05", label: "Cup" },
];

interface RoastCurveNavProps {
  activeStage: number;
  progressRef: React.RefObject<SVGPathElement | null>;
  mobileBarRef: React.RefObject<HTMLDivElement | null>;
  isDarkStage: boolean;
  onJumpTo: (id: string) => void;
}

export function RoastCurveNav({
  activeStage,
  progressRef,
  mobileBarRef,
  isDarkStage,
  onJumpTo,
}: RoastCurveNavProps) {
  return (
    <>
      {/* Desktop Edge Roast Curve Navigator (>=1024px) */}
      <nav
        aria-label="Roast stage progress"
        className="hidden lg:flex fixed right-5 xl:right-8 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-4 select-none"
      >
        <div className="flex items-center gap-3">
          {/* Interactive Stage Labels & Dots */}
          <ol className="flex flex-col justify-between h-[260px] py-1">
            {ROAST_STAGES.map((stage, idx) => {
              const isActive = activeStage === idx;
              return (
                <li key={stage.id} className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => onJumpTo(stage.id)}
                    aria-current={isActive ? "step" : undefined}
                    className={cn(
                      "group flex items-center gap-2.5 py-1 px-1.5 text-[10px] uppercase tracking-[0.22em] transition-opacity duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-caramel",
                      isActive ? "opacity-100 font-semibold" : "opacity-55 hover:opacity-95"
                    )}
                  >
                    <span
                      className={cn(
                        "transition-opacity duration-200",
                        isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                      )}
                    >
                      {stage.step} {stage.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "w-2 h-2 rounded-full border transition-transform duration-200",
                        isActive
                          ? "bg-caramel border-caramel scale-125"
                          : isDarkStage
                          ? "border-cream/60 bg-transparent group-hover:border-cream"
                          : "border-espresso/60 bg-transparent group-hover:border-espresso"
                      )}
                    />
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Self-Drawing Thin Roast Curve SVG */}
          <div className="relative w-7 h-[268px]" aria-hidden="true">
            <svg
              viewBox="0 0 28 268"
              fill="none"
              className="w-full h-full overflow-visible"
            >
              <path
                d="M 8 10 C 8 64, 24 88, 19 134 C 14 178, 5 208, 20 258"
                stroke="currentColor"
                strokeOpacity={0.22}
                strokeWidth={1.25}
                strokeLinecap="round"
              />
              <path
                ref={progressRef}
                d="M 8 10 C 8 64, 24 88, 19 134 C 14 178, 5 208, 20 258"
                stroke="#B47B4D"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onJumpTo("stage-cup")}
          className={cn(
            "inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] px-2.5 py-1.5 border transition-colors",
            isDarkStage
              ? "border-cream/30 text-cream hover:border-cream"
              : "border-espresso/30 text-espresso-ink hover:border-espresso"
          )}
        >
          <span>Skip</span>
          <ArrowDown className="w-3 h-3" />
        </button>
      </nav>

      {/* Mobile & Tablet Edge Progress Rail (<1024px) */}
      <nav
        aria-label="Roast stages"
        className="lg:hidden fixed top-16 md:top-20 left-0 right-0 z-30 border-b border-espresso/15 bg-cream/95 backdrop-blur-md text-espresso-ink"
      >
        <div className="relative h-[2px] w-full bg-espresso/10 overflow-hidden">
          <div
            ref={mobileBarRef}
            className="h-full w-full bg-caramel origin-left"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
        <div className="max-w-[1440px] mx-auto px-4 py-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {ROAST_STAGES.map((stage, idx) => {
              const isActive = activeStage === idx;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => onJumpTo(stage.id)}
                  aria-current={isActive ? "step" : undefined}
                  className={cn(
                    "px-2 py-1 text-[10px] uppercase tracking-[0.16em] whitespace-nowrap transition-colors",
                    isActive
                      ? "bg-espresso text-cream font-semibold"
                      : "text-espresso-ink/75 hover:text-espresso"
                  )}
                >
                  {stage.step} {isActive ? stage.label : ""}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => onJumpTo("stage-cup")}
            className="shrink-0 text-[10px] uppercase tracking-[0.18em] font-semibold text-espresso-ink underline underline-offset-4 px-1"
          >
            Skip to Cup
          </button>
        </div>
      </nav>
    </>
  );
}
