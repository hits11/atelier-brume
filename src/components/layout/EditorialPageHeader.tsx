import React from "react";

interface EditorialPageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
}

export function EditorialPageHeader({
  eyebrow,
  title,
  subtitle,
  align = "left",
}: EditorialPageHeaderProps) {
  return (
    <section className="pt-28 pb-10 md:pt-36 md:pb-14 border-b border-espresso/15 bg-cream">
      <div
        className={`max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 ${
          align === "center" ? "text-center max-w-3xl" : ""
        }`}
      >
        <p className="text-[11px] uppercase tracking-[0.26em] text-coffee font-medium mb-3">
          {eyebrow}
        </p>
        <h1 className="font-editorial text-[clamp(2.25rem,5vw,4.5rem)] text-espresso tracking-[-0.03em] leading-[0.98] font-normal">
          {title}
        </h1>
        {subtitle && (
          <p
            className={`mt-4 text-sm sm:text-base md:text-lg text-espresso-ink/80 leading-relaxed ${
              align === "center" ? "mx-auto max-w-2xl" : "max-w-2xl"
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
