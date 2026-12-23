"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import type { MetalPrice } from "@/services/api/metal-prices";

interface InteractiveTickerStripProps {
  metals: MetalPrice[];
}

export default function InteractiveTickerStrip({ metals }: InteractiveTickerStripProps) {
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);

  const selectedMetal = metals.find((m) => m.symbol === selectedSymbol) ?? null;

  useEffect(() => {
    if (!selectedSymbol) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedSymbol(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedSymbol]);

  return (
    <div aria-label="Commodity market prices" className="w-full bg-white">
      <div className="border-editorial-border h-10 w-full border-b">
        <div className="homepage-container flex h-full items-center justify-between gap-4">
          <div className="scrollbar-hide flex min-w-0 flex-1 items-center gap-3 overflow-x-auto overscroll-x-contain">
            {metals.map((metal, index) => {
              const isUp = metal.direction === "up";
              const isDown = metal.direction === "down";
              const isSelected = selectedSymbol === metal.symbol;
              const changeColor = isUp
                ? "text-emerald-700"
                : isDown
                  ? "text-red-700"
                  : "text-editorial-meta";

              return (
                <button
                  key={metal.symbol}
                  type="button"
                  onClick={() =>
                    setSelectedSymbol((prev) => (prev === metal.symbol ? null : metal.symbol))
                  }
                  aria-expanded={isSelected}
                  title={`Inspect ${metal.name} (${metal.element}) price details`}
                  className={`flex shrink-0 items-center gap-1.5 rounded-sm px-2 py-1 text-xs whitespace-nowrap transition-colors ${
                    index < metals.length - 1 ? "border-editorial-border border-r pr-4" : ""
                  } ${
                    isSelected
                      ? "bg-editorial-surface text-brand-navy"
                      : "hover:bg-editorial-surface"
                  } ${!metal.live ? "opacity-60" : ""}`}
                >
                  <span aria-hidden="true" className={`text-[10px] leading-none ${changeColor}`}>
                    {isUp ? "▲" : isDown ? "▼" : "—"}
                  </span>
                  <span className="text-editorial-text font-bold">{metal.name}</span>
                  <span className="text-editorial-text font-medium tabular-nums">
                    {metal.price}
                  </span>
                  <span className="text-editorial-meta text-[11px]">{metal.unit}</span>
                  {metal.live && metal.changePercent && (
                    <span className={`font-semibold tabular-nums ${changeColor}`}>
                      {metal.changePercent}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <Link
            href="/news"
            className="text-brand-navy hover:text-brand-bronze hidden shrink-0 items-center gap-1.5 text-xs font-semibold whitespace-nowrap transition-colors md:inline-flex"
          >
            <span aria-hidden="true" className="text-brand-bronze text-[10px]">
              &#9654;
            </span>
            <span>Markets &amp; Mining News</span>
          </Link>
        </div>
      </div>

      {selectedMetal && (
        <div className="border-editorial-border bg-editorial-surface border-b">
          <div className="homepage-container flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="bg-brand-navy inline-flex items-center gap-1 rounded-sm px-2 py-0.5 font-bold text-white">
                {selectedMetal.element} · {selectedMetal.atomicNumber}
              </span>
              <span className="text-editorial-text font-bold">
                {selectedMetal.name} ({selectedMetal.symbol})
              </span>
              <span className="text-editorial-secondary capitalize">
                {selectedMetal.group} metals
              </span>
              <span className="text-editorial-text font-semibold tabular-nums">
                {selectedMetal.price} {selectedMetal.unit}
              </span>
              {selectedMetal.change && (
                <span
                  className={`font-semibold tabular-nums ${
                    selectedMetal.direction === "up"
                      ? "text-emerald-700"
                      : selectedMetal.direction === "down"
                        ? "text-red-700"
                        : "text-editorial-meta"
                  }`}
                >
                  24h: {selectedMetal.change}{" "}
                  {selectedMetal.changePercent ? `(${selectedMetal.changePercent})` : ""}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/news"
                className="text-brand-navy hover:text-brand-bronze inline-flex items-center gap-1 font-semibold hover:underline"
              >
                <span>Latest mining news</span>
                <ArrowRight className="size-3" />
              </Link>
              <button
                type="button"
                onClick={() => setSelectedSymbol(null)}
                aria-label="Close commodity details"
                className="text-editorial-meta hover:text-editorial-text inline-flex size-6 items-center justify-center rounded-sm transition-colors hover:bg-white"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
