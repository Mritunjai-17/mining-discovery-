"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { FocusEvent } from "react";
import type { MetalChartData } from "@/services/api/metal-prices";
import "./metal-chart/metal-chart.css";
import {
  RANGES,
  computeMetalStats,
  extractPoints,
  filterPointsByRange,
  formatSignedPct,
  formatSignedUsd,
  fullDateFormatter,
  usdFormatter,
  type Range,
} from "./metal-chart/chart-utils";
import CommodityCard from "./metal-chart/CommodityCard";
import MetalPlotSvg, { type CompareSeriesItem } from "./metal-chart/MetalPlotSvg";

const AUTO_ROTATE_MS = 6000;

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeVisibility(callback: () => void) {
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}

function getVisibilitySnapshot() {
  return document.hidden;
}

const getServerFalse = () => false;

const COMPARE_SERIES_STYLES = [
  { colorVar: "var(--mc-compare-1)", swatchClass: "mc-swatch-1" },
  { colorVar: "var(--mc-compare-2)", swatchClass: "mc-swatch-2" },
  { colorVar: "var(--mc-compare-3)", swatchClass: "mc-swatch-3" },
];

export default function MetalPriceChartClient({ data }: { data: MetalChartData }) {
  const [symbol, setSymbol] = useState(data.metals[0]?.symbol ?? "");
  const [range, setRange] = useState<Range>("6M");
  const [compareMode, setCompareMode] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isHoverPaused, setIsHoverPaused] = useState(false);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerFalse
  );
  const isTabHidden = useSyncExternalStore(
    subscribeVisibility,
    getVisibilitySnapshot,
    getServerFalse
  );

  // Precompute genuine series and period stats for all available metals
  const metalSummaries = useMemo(() => {
    return data.metals
      .map((metal) => {
        const allPoints = extractPoints(data.dates, metal);
        const rangePoints = filterPointsByRange(allPoints, range);
        const stats = computeMetalStats(allPoints, rangePoints, metal.current);
        if (!stats) return null;
        return { metal, allPoints, rangePoints, stats };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [data.dates, data.metals, range]);

  const activeSummary =
    metalSummaries.find((item) => item.metal.symbol === symbol) ?? metalSummaries[0];

  const isRotationActive =
    !compareMode &&
    !isHoverPaused &&
    !isTabHidden &&
    !prefersReducedMotion &&
    activeIndex === null &&
    metalSummaries.length > 1;

  useEffect(() => {
    if (!isRotationActive) return;

    const timer = window.setInterval(() => {
      setSymbol((prev) => {
        const currentIndex = metalSummaries.findIndex((item) => item.metal.symbol === prev);
        const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % metalSummaries.length : 0;
        return metalSummaries[nextIndex].metal.symbol;
      });
    }, AUTO_ROTATE_MS);

    return () => window.clearInterval(timer);
  }, [isRotationActive, metalSummaries]);

  const compareSeries = useMemo<(CompareSeriesItem & { swatchClass: string })[]>(() => {
    if (!compareMode || !activeSummary) return [];
    let otherColorIdx = 0;
    return metalSummaries.map((item) => {
      const isPrimary = item.metal.symbol === activeSummary.metal.symbol;
      const style = isPrimary
        ? { colorVar: "var(--mc-gold)", swatchClass: "mc-swatch-gold" }
        : COMPARE_SERIES_STYLES[otherColorIdx++ % COMPARE_SERIES_STYLES.length];
      const base = item.rangePoints[0]?.price || 1;
      return {
        symbol: item.metal.symbol,
        name: item.metal.name,
        colorVar: style.colorVar,
        swatchClass: style.swatchClass,
        isPrimary,
        points: item.rangePoints.map((pt) => ({
          time: pt.time,
          price: pt.price,
          pct: ((pt.price - base) / base) * 100,
        })),
      };
    });
  }, [compareMode, activeSummary, metalSummaries]);

  if (!activeSummary) {
    return (
      <section aria-label="Precious Metals Market" className="metal-chart-scope w-full border-b">
        <div className="homepage-container py-6">
          <div className="mc-surface rounded-lg border p-4">
            <p className="text-sm font-semibold">Precious Metals Market</p>
            <p className="mc-muted mt-1 text-xs">
              Historical pricing data is currently unavailable. Please check back shortly.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const { metal, rangePoints, stats } = activeSummary;
  const cleanUnit = metal.unit.replace(/^\s*\/\s*/, "");
  const isPositive = stats.pctChange > 0;
  const isNegative = stats.pctChange < 0;
  const badgeClass = isPositive
    ? "mc-positive-badge"
    : isNegative
      ? "mc-negative-badge"
      : "mc-surface mc-muted";
  const periodLabel = range === "All" ? "All available data" : `${range} performance`;

  const lastDateStr = data.dates[data.dates.length - 1];
  const lastDateLabel = lastDateStr
    ? fullDateFormatter.format(Date.parse(`${lastDateStr}T00:00:00Z`))
    : null;

  const handleSelectMetal = (nextSymbol: string) => {
    setSymbol(nextSymbol);
    setActiveIndex(null);
  };

  const handleSelectRange = (nextRange: Range) => {
    setRange(nextRange);
    setActiveIndex(null);
  };

  const handleToggleCompare = () => {
    setCompareMode((prev) => !prev);
    setActiveIndex(null);
  };

  const handleBlurCapture = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsHoverPaused(false);
    }
  };

  return (
    <section
      aria-label="Precious Metals Market"
      onMouseEnter={() => setIsHoverPaused(true)}
      onMouseLeave={() => setIsHoverPaused(false)}
      onFocusCapture={() => setIsHoverPaused(true)}
      onBlurCapture={handleBlurCapture}
      className="metal-chart-scope w-full border-b"
    >
      <div className="homepage-container py-4 md:py-5">
        {/* Section Header — single compact editorial bar */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h2 className="mc-heading font-bold tracking-tight">Precious Metals Market</h2>
            <span aria-hidden="true" className="mc-muted hidden text-xs sm:inline">
              ·
            </span>
            <p className="mc-muted text-xs font-medium">Global commodity price overview</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="mc-surface inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-medium">
              <span aria-hidden="true" className="mc-gold-dot size-1.5 rounded-full" />
              <span>Daily Reference</span>
            </span>
            {lastDateLabel && (
              <time dateTime={lastDateStr} className="mc-muted font-medium tabular-nums">
                Updated {lastDateLabel}
              </time>
            )}
          </div>
        </div>

        {/* Commodity Selection Cards */}
        <div
          role="group"
          aria-label="Select precious metal"
          className="mt-2.5 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4 lg:gap-4"
        >
          {metalSummaries.map((item) => (
            <CommodityCard
              key={item.metal.symbol}
              symbol={item.metal.symbol}
              name={item.metal.name}
              unit={item.metal.unit}
              currentPrice={item.stats.currentPrice}
              pctChange={item.stats.pctChange}
              points={item.rangePoints}
              range={range}
              selected={item.metal.symbol === metal.symbol}
              onSelect={() => handleSelectMetal(item.metal.symbol)}
            />
          ))}
        </div>

        {/* Main Chart Panel */}
        <div className="mc-border mt-2.5 rounded-lg border bg-white p-3 sm:px-4 sm:py-3">
          {/* Chart Header — inline price & controls on desktop */}
          <div className="mc-border flex flex-col gap-2 border-b pb-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-sm font-bold tracking-tight">
                {metal.name} <span className="mc-muted font-semibold">({metal.symbol})</span>
              </span>

              <div className="flex items-baseline gap-1.5">
                <span className="mc-main-price font-bold tracking-tight tabular-nums">
                  {usdFormatter.format(stats.currentPrice)}
                </span>
                <span className="mc-muted text-xs font-semibold">USD/{cleanUnit}</span>
              </div>

              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${badgeClass}`}
              >
                <span aria-hidden="true">{isPositive ? "▲" : isNegative ? "▼" : "—"}</span>
                <span>{formatSignedUsd(stats.absChange)}</span>
                <span>({formatSignedPct(stats.pctChange)})</span>
              </span>

              <span className="mc-muted text-xs font-medium">{periodLabel}</span>
            </div>

            {/* Timeframe Selector & Compare Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 lg:justify-end">
              <div
                role="group"
                aria-label="Chart time range"
                className="mc-surface inline-flex items-center rounded-md border p-0.5"
              >
                {RANGES.map((r) => {
                  const selected = r === range;
                  return (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSelectRange(r)}
                      className={`min-h-8 min-w-8 rounded-md px-2 text-xs font-semibold tracking-wide transition-colors duration-200 sm:min-w-9 sm:px-2.5 ${
                        selected ? "mc-range-active" : "mc-range-idle"
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>

              {metalSummaries.length > 1 && (
                <button
                  type="button"
                  aria-pressed={compareMode}
                  onClick={handleToggleCompare}
                  className={`min-h-9 rounded-md border px-3 text-xs font-semibold transition-colors duration-200 ${
                    compareMode ? "mc-compare-active" : "mc-card mc-muted"
                  }`}
                >
                  {compareMode ? "Compare %: On" : "Compare %"}
                </button>
              )}
            </div>
          </div>

          {/* Compare Legend */}
          {compareMode && compareSeries.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <span className="mc-muted font-medium">Indexed % change ({range}):</span>
              {compareSeries.map((series) => {
                const lastPct = series.points[series.points.length - 1]?.pct ?? 0;
                return (
                  <span key={series.symbol} className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className={`inline-block h-0.5 w-3.5 rounded-full ${series.swatchClass}`}
                    />
                    <span className={series.isPrimary ? "font-bold" : "mc-muted font-medium"}>
                      {series.name}
                    </span>
                    <span
                      className={`font-semibold tabular-nums ${
                        lastPct > 0 ? "mc-positive" : lastPct < 0 ? "mc-negative" : "mc-muted"
                      }`}
                    >
                      {formatSignedPct(lastPct)}
                    </span>
                  </span>
                );
              })}
            </div>
          )}

          {/* Plot Area */}
          <div className="mt-1.5">
            <MetalPlotSvg
              metalName={metal.name}
              metalUnit={metal.unit}
              points={rangePoints}
              currentPrice={stats.currentPrice}
              range={range}
              compareMode={compareMode}
              compareSeries={compareSeries}
              activeIndex={activeIndex}
              onActiveIndexChange={setActiveIndex}
            />
          </div>

          {/* Compact Statistics & Attribution Footer */}
          <div className="mc-border mt-1.5 flex flex-col gap-2 border-t pt-2 xl:flex-row xl:items-center xl:justify-between">
            <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs sm:flex sm:flex-wrap sm:items-center sm:gap-x-6">
              <div className="flex items-baseline gap-1.5">
                <span className="mc-muted font-medium">
                  {range === "All" ? "Period" : range} High
                </span>
                <span className="font-bold tabular-nums">
                  {usdFormatter.format(stats.periodHigh)}
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="mc-muted font-medium">
                  {range === "All" ? "Period" : range} Low
                </span>
                <span className="font-bold tabular-nums">
                  {usdFormatter.format(stats.periodLow)}
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="mc-muted font-medium">52W High</span>
                <span className="font-bold tabular-nums">{usdFormatter.format(stats.high52w)}</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="mc-muted font-medium">52W Low</span>
                <span className="font-bold tabular-nums">{usdFormatter.format(stats.low52w)}</span>
              </div>
              {stats.priorClose !== null && (
                <div className="flex items-baseline gap-1.5">
                  <span className="mc-muted font-medium">Prior</span>
                  <span className="font-bold tabular-nums">
                    {usdFormatter.format(stats.priorClose)}
                  </span>
                </div>
              )}
            </div>

            <p className="mc-muted text-[11px] tabular-nums">
              Source: {data.sourceLabel ?? "Market Reference Data"}
              {lastDateLabel ? ` · Snapshot ${lastDateLabel}` : ""}
            </p>
          </div>
        </div>

        <p aria-live={isRotationActive ? "off" : "polite"} className="sr-only">
          {metal.name} {usdFormatter.format(stats.currentPrice)},{" "}
          {isPositive ? "up" : isNegative ? "down" : "unchanged"}{" "}
          {Math.abs(stats.pctChange).toFixed(2)} percent over{" "}
          {range === "All" ? "all available data" : range}.
        </p>
      </div>
    </section>
  );
}
