import React from "react";

export default function MenuLoading() {
  return (
    <div className="bg-cream min-h-screen pt-32 pb-20">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-10 space-y-10 animate-pulse">
        <div className="space-y-4 pb-10 border-b border-espresso/12">
          <div className="h-3 w-32 bg-sand" />
          <div className="h-12 w-72 sm:w-96 bg-sand" />
          <div className="h-4 w-full max-w-xl bg-sand/70" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="space-y-4">
              <div className="aspect-[4/5] w-full bg-sand/70" />
              <div className="h-3 w-24 bg-sand" />
              <div className="h-6 w-48 bg-sand" />
              <div className="h-4 w-full bg-sand/60" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
