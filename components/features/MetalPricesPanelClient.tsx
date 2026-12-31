"use client";

import { useMemo, useState } from "react";
import type { MetalChartData } from "@/services/api/metal-prices";
import {
  computeDailyChange,
  computeMetalStats,
  extractPoints,
  filterPointsByRange,
  formatSignedPct,
  fullDateFormatter,
  rangeStartTime,
  usdFormatter,
  type Range,
} from "./metal-chart/chart-utils";
import MetalPlotSvg from "./metal-chart/MetalPlotSvg";

const PANEL_RANGES = ["1M", "3M", "6M", "1Y"] as const satisfies readonly Range[];
type PanelRange = (typeof PANEL_RANGES)[number];

const toneClass = (value: number | null) =>
  !value ? "mc-muted" : value > 0 ? "mc-positive" : "mc-negative";

export default function MetalPricesPanelClient({ data }: { data: MetalChartData }) {
  const [symbol, setSymbol] = useState("XAU");
  const [range, setRange] = useState<PanelRange>("6M");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const metals = useMemo(
    () => data.metals.map((metal) => ({ metal, points: extractPoints(data.dates, metal) })),
    [data]
  );
  const selected = metals.find((item) => item.metal.symbol === symbol) ?? metals[0];
  if (!selected) return null;

  const { metal, points } = selected;
  const rangePoints = filterPointsByRange(points, range);
  const stats = computeMetalStats(points, rangePoints, metal.current);
  // filterPointsByRange falls back to all points when a range is empty; never
  // label that longer history as the chosen range.
  const lastTime = points[points.length - 1]?.time ?? 0;
  const hasRange = stats !== null && rangePoints[0].time >= rangeStartTime(range, lastTime);
  const updated = data.dates[data.dates.length - 1];

  return (
    <>
      <div role="group" aria-label="Select a metal">
        {metals.map((item) => {
          const isSelected = item.metal.symbol === metal.symbol;
          const daily = computeDailyChange(item.points);
          const price = item.metal.current ?? item.points[item.points.length - 1]?.price;
          return (
            <button
              key={item.metal.symbol}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                setSymbol(item.metal.symbol);
                setActiveIndex(null);
              }}
              className={`mc-row flex min-h-9 w-full items-center gap-2 px-4 py-1.5 text-left text-[13px] transition-colors ${
                isSelected ? "mc-row-selected" : ""
              }`}
            >
              <span className="min-w-0 flex-1 font-semibold">{item.metal.name}</span>
              <span className="font-semibold tabular-nums">
                {price === undefined ? "—" : usdFormatter.format(price)}
              </span>
              <span
                className={`w-14 text-right text-xs font-semibold tabular-nums ${toneClass(daily)}`}
              >
                {daily === null ? "—" : formatSignedPct(daily)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mc-border mt-1.5 border-t px-4 pt-2.5 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p aria-live="polite" className="text-xs font-semibold tabular-nums">
            {metal.name}{" "}
            {hasRange && (
              <span className={toneClass(stats.pctChange)}>
                {formatSignedPct(stats.pctChange)}
                <span className="sr-only"> over {range}</span>
              </span>
            )}
          </p>
          <div role="group" aria-label="Chart time range" className="-mr-1.5 flex">
            {PANEL_RANGES.map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={r === range}
                onClick={() => {
                  setRange(r);
                  setActiveIndex(null);
                }}
                className={`min-h-8 min-w-8 rounded-[4px] px-1.5 text-xs font-semibold transition-colors ${
                  r === range ? "underline decoration-2 underline-offset-4" : "mc-range-idle"
                }`}
                style={r === range ? { textDecorationColor: "var(--mc-gold)" } : undefined}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-1">
          {hasRange ? (
            <MetalPlotSvg
              compact
              metalName={metal.name}
              metalUnit={metal.unit}
              points={rangePoints}
              currentPrice={stats.currentPrice}
              range={range}
              compareMode={false}
              compareSeries={[]}
              activeIndex={activeIndex}
              onActiveIndexChange={setActiveIndex}
            />
          ) : (
            <p
              role="status"
              className="mc-surface mc-muted flex h-36 items-center justify-center rounded-[4px] px-4 text-center text-xs"
            >
              No {range} price history is available for {metal.name}.
            </p>
          )}
        </div>

        <p className="mc-muted mt-2 text-[11px] leading-snug">
          Source: {data.sourceLabel ?? "Market reference data"}
          {updated && (
            <>
              {" · Updated "}
              <time dateTime={updated}>
                {fullDateFormatter.format(Date.parse(`${updated}T00:00:00Z`))}
              </time>
            </>
          )}
        </p>
      </div>
    </>
  );
}
