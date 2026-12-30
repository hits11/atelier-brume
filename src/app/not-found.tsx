import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-5 pt-20 pb-24">
      <div className="max-w-lg w-full text-center space-y-6 p-8 sm:p-10 border border-espresso/15 bg-cream-soft">
        <p className="text-[11px] uppercase tracking-[0.26em] text-coffee">
          404 · Page Not Found
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-espresso">
          This Page Could Not Be Found
        </h1>
        <p className="text-sm text-espresso-ink/80 leading-relaxed">
          The route you requested does not exist. Explore our seasonal menu or
          return to the Atelier Brume homepage.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="px-6 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2 hover:bg-coffee transition-colors"
          >
            <span>Return Home</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/menu"
            className="px-6 py-3.5 border border-espresso text-xs uppercase tracking-[0.2em] font-semibold hover:bg-sand/60 transition-colors"
          >
            Explore Menu
          </Link>
        </div>
      </div>
    </div>
  );
}
