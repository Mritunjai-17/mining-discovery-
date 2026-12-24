"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type { MetalChartData } from "@/services/api/metal-prices";

const RANGES = ["1M", "3M", "6M", "YTD", "1Y", "All"] as const;
type Range = (typeof RANGES)[number];

const DAY_MS = 24 * 60 * 60 * 1000;
const RANGE_DAYS: Partial<Record<Range, number>> = { "1M": 30, "3M": 91, "6M": 182, "1Y": 365 };

const AXIS_RIGHT = 58; // room for price labels on the right
const AXIS_BOTTOM = 22; // room for date labels along the bottom
const PAD_TOP = 8;
const PAD_LEFT = 2;

interface Point {
  time: number;
  price: number;
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const usdWhole = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const fullDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const dayMonth = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const monthYear = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function rangeStart(range: Range, lastTime: number): number {
  if (range === "All") return -Infinity;
  if (range === "YTD") return Date.UTC(new Date(lastTime).getUTCFullYear(), 0, 1);
  return lastTime - (RANGE_DAYS[range] ?? 365) * DAY_MS;
}

/** "Nice" evenly spaced axis values covering [min, max]. */
function niceTicks(min: number, max: number, count: number): number[] {
  const span = max - min || 1;
  const rough = span / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough * 0.7) ?? rough;
  const ticks: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-6; v += step) ticks.push(v);
  return ticks;
}

/** Smooth path through the points (monotone cubic, so it never overshoots a price). */
function smoothPath(points: { x: number; y: number }[]): string {
  const n = points.length;
  if (n === 0) return "";
  if (n === 1) return `M${points[0].x},${points[0].y}`;

  const dx: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(points[i + 1].x - points[i].x || 1e-6);
    slope.push((points[i + 1].y - points[i].y) / dx[i]);
  }

  const tangent: number[] = [slope[0]];
  for (let i = 1; i < n - 1; i++) {
    if (slope[i - 1] * slope[i] <= 0) {
      tangent.push(0);
    } else {
      const w1 = 2 * dx[i] + dx[i - 1];
      const w2 = dx[i] + 2 * dx[i - 1];
      tangent.push((w1 + w2) / (w1 / slope[i - 1] + w2 / slope[i]));
    }
  }
  tangent.push(slope[n - 2]);

  let d = `M${points[0].x.toFixed(2)},${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const third = dx[i] / 3;
    d +=
      `C${(points[i].x + third).toFixed(2)},${(points[i].y + tangent[i] * third).toFixed(2)}` +
      ` ${(points[i + 1].x - third).toFixed(2)},${(points[i + 1].y - tangent[i + 1] * third).toFixed(2)}` +
      ` ${points[i + 1].x.toFixed(2)},${points[i + 1].y.toFixed(2)}`;
  }
  return d;
}

export default function MetalPriceChartClient({ data }: { data: MetalChartData }) {
  const gradientId = useId();
  const plotRef = useRef<HTMLDivElement>(null);
  const [symbol, setSymbol] = useState(data.metals[0]?.symbol ?? "");
  const [range, setRange] = useState<Range>("6M");
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((prev) =>
        prev && prev.width === width && prev.height === height ? prev : { width, height }
      );
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const metal = data.metals.find((m) => m.symbol === symbol) ?? data.metals[0];

  // Every genuine data point for the selected metal.
  const allPoints = useMemo<Point[]>(() => {
    if (!metal) return [];
    const points: Point[] = [];
    data.dates.forEach((date, i) => {
      const price = metal.prices[i];
      if (price !== null) points.push({ time: Date.parse(`${date}T00:00:00Z`), price });
    });
    return points;
  }, [data.dates, metal]);

  const points = useMemo<Point[]>(() => {
    if (allPoints.length === 0) return [];
    const from = rangeStart(range, allPoints[allPoints.length - 1].time);
    const inRange = allPoints.filter((p) => p.time >= from);
    return inRange.length >= 2 ? inRange : allPoints;
  }, [allPoints, range]);

  if (!metal || points.length < 2) return null;

  const first = points[0];
  const last = points[points.length - 1];
  const currentPrice = metal.current ?? last.price;
  const changePct = ((currentPrice - first.price) / first.price) * 100;
  const changeTone =
    changePct > 0 ? "text-emerald-700" : changePct < 0 ? "text-red-700" : "text-editorial-meta";

  // Geometry (only once the plot has been measured in the browser).
  const width = size?.width ?? 0;
  const height = size?.height ?? 0;
  const plotW = Math.max(width - AXIS_RIGHT - PAD_LEFT, 1);
  const plotH = Math.max(height - AXIS_BOTTOM - PAD_TOP, 1);

  const prices = points.map((p) => p.price);
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  const pad = (hi - lo || hi * 0.01 || 1) * 0.12;
  const yMin = lo - pad;
  const yMax = hi + pad;
  const span = last.time - first.time || 1;

  const xOf = (time: number) => PAD_LEFT + ((time - first.time) / span) * plotW;
  const yOf = (price: number) => PAD_TOP + (1 - (price - yMin) / (yMax - yMin)) * plotH;

  const coords = points.map((p) => ({ x: xOf(p.time), y: yOf(p.price) }));
  const linePath = smoothPath(coords);
  const baseY = PAD_TOP + plotH;
  const areaPath = `${linePath}L${coords[coords.length - 1].x.toFixed(2)},${baseY}L${coords[0].x.toFixed(2)},${baseY}Z`;

  const fittingTicks = niceTicks(yMin, yMax, 5).filter(
    (v) => yOf(v) > PAD_TOP + 6 && yOf(v) < baseY - 2
  );
  // Never crowd the price axis: thin to every other label when there are many.
  const yTicks =
    fittingTicks.length > 5 ? fittingTicks.filter((_, i) => i % 2 === 0) : fittingTicks;
  const wholeDollars = yTicks.every((v) => Number.isInteger(v));

  const xTickCount = width < 480 ? 3 : width < 800 ? 4 : 6;
  const longRange = span > 200 * DAY_MS;
  const xTicks = Array.from({ length: xTickCount }, (_, i) => {
    const time = first.time + (span * i) / (xTickCount - 1);
    return { time, x: xOf(time) };
  });

  const active = activeIndex !== null ? points[Math.min(activeIndex, points.length - 1)] : null;
  const activeCoord =
    activeIndex !== null ? coords[Math.min(activeIndex, coords.length - 1)] : null;

  const nearestIndex = (clientX: number) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const x = clientX - rect.left;
    let best = 0;
    let bestDistance = Infinity;
    // Points are ordered by x, so a binary search finds the neighbour quickly.
    let low = 0;
    let high = coords.length - 1;
    while (low <= high) {
      const mid = (low + high) >> 1;
      const distance = Math.abs(coords[mid].x - x);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = mid;
      }
      if (coords[mid].x < x) low = mid + 1;
      else high = mid - 1;
    }
    return best;
  };

  const onPointer = (e: PointerEvent<HTMLDivElement>) => setActiveIndex(nearestIndex(e.clientX));

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const lastIndex = points.length - 1;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const step = e.key === "ArrowLeft" ? -1 : 1;
      setActiveIndex((prev) => Math.max(0, Math.min(lastIndex, (prev ?? lastIndex + 1) + step)));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(lastIndex);
    } else if (e.key === "Escape") {
      setActiveIndex(null);
    }
  };

  const selectMetal = (next: string) => {
    setSymbol(next);
    setActiveIndex(null);
  };
  const selectRange = (next: Range) => {
    setRange(next);
    setActiveIndex(null);
  };

  // Keep the tooltip inside the plot.
  const tooltipLeft = activeCoord ? Math.max(4, Math.min(activeCoord.x - 60, width - 124)) : 0;
  const tooltipBelow = activeCoord ? activeCoord.y < 56 : false;

  return (
    <section aria-label="Metal prices" className="border-editorial-border w-full border-b bg-white">
      <div className="homepage-container grid grid-cols-1 gap-x-8 gap-y-3 py-4 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:items-stretch">
        {/* Selected metal, price and change */}
        <div className="flex min-w-0 flex-col justify-between gap-3">
          <div className="scrollbar-hide -mx-1 flex gap-1 overflow-x-auto px-1">
            {data.metals.map((m) => {
              const selected = m.symbol === metal.symbol;
              return (
                <button
                  key={m.symbol}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => selectMetal(m.symbol)}
                  className={`shrink-0 rounded-sm px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? "bg-brand-navy text-white"
                      : "text-editorial-secondary hover:bg-editorial-surface hover:text-brand-navy"
                  }`}
                >
                  {m.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 md:block">
            <div>
              <h2 className="text-brand-navy text-sm font-bold">
                {metal.name}{" "}
                <span className="text-editorial-meta text-xs font-medium">USD {metal.unit}</span>
              </h2>
              <p className="text-brand-navy mt-0.5 text-2xl leading-tight font-bold tabular-nums sm:text-[28px]">
                {usd.format(currentPrice)}
              </p>
            </div>
            <p className="text-xs font-semibold tabular-nums md:mt-1">
              <span className={changeTone}>
                <span aria-hidden="true">{changePct > 0 ? "▲ " : changePct < 0 ? "▼ " : ""}</span>
                {changePct > 0 ? "+" : ""}
                {changePct.toFixed(2)}%
              </span>{" "}
              <span className="text-editorial-meta font-medium">
                {range === "All" ? "all data" : range}
              </span>
            </p>
          </div>
        </div>

        {/* Range filters and chart */}
        <div className="min-w-0">
          <div
            role="group"
            aria-label="Chart time range"
            className="mb-1 flex items-center gap-1 md:justify-end"
          >
            {RANGES.map((r) => {
              const selected = r === range;
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => selectRange(r)}
                  className={`min-w-9 rounded-sm px-2 py-1 text-[11px] font-semibold tracking-wide transition-colors ${
                    selected
                      ? "bg-brand-gold text-brand-navy"
                      : "text-editorial-secondary hover:bg-editorial-surface hover:text-brand-navy"
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>

          <div
            ref={plotRef}
            role="group"
            tabIndex={0}
            aria-label={`${metal.name} price chart, ${fullDate.format(first.time)} to ${fullDate.format(last.time)}. Use the left and right arrow keys to read individual prices.`}
            onPointerMove={onPointer}
            onPointerDown={onPointer}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") setActiveIndex(null);
            }}
            onKeyDown={onKeyDown}
            onBlur={() => setActiveIndex(null)}
            className="relative h-[132px] w-full cursor-crosshair touch-pan-y select-none sm:h-[148px]"
          >
            {size && width > 0 && (
              <svg
                width={width}
                height={height}
                viewBox={`0 0 ${width} ${height}`}
                aria-hidden="true"
                className="block"
              >
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--brand-gold)" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="var(--brand-gold)" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {yTicks.map((value) => (
                  <g key={value}>
                    <line
                      x1={PAD_LEFT}
                      x2={PAD_LEFT + plotW}
                      y1={yOf(value)}
                      y2={yOf(value)}
                      stroke="var(--brand-navy)"
                      strokeOpacity="0.07"
                    />
                    <text
                      x={PAD_LEFT + plotW + 8}
                      y={yOf(value)}
                      dominantBaseline="middle"
                      className="fill-editorial-secondary text-[10px] tabular-nums"
                    >
                      {wholeDollars ? usdWhole.format(value) : usd.format(value)}
                    </text>
                  </g>
                ))}

                <path d={areaPath} fill={`url(#${gradientId})`} />
                <path
                  d={linePath}
                  fill="none"
                  stroke="var(--brand-gold)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />

                {xTicks.map((tick, i) => (
                  <text
                    key={tick.time}
                    x={tick.x}
                    y={height - 5}
                    textAnchor={i === 0 ? "start" : i === xTicks.length - 1 ? "end" : "middle"}
                    className="fill-editorial-secondary text-[10px]"
                  >
                    {longRange ? monthYear.format(tick.time) : dayMonth.format(tick.time)}
                  </text>
                ))}

                {activeCoord && (
                  <circle
                    cx={activeCoord.x}
                    cy={activeCoord.y}
                    r="4.5"
                    fill="var(--brand-gold)"
                    stroke="#fff"
                    strokeWidth="2"
                  />
                )}
              </svg>
            )}

            {active && activeCoord && (
              <div
                className="bg-brand-navy pointer-events-none absolute w-[120px] rounded-sm px-2.5 py-1.5 text-center shadow-md"
                style={{
                  left: tooltipLeft,
                  top: tooltipBelow ? activeCoord.y + 12 : activeCoord.y - 52,
                }}
              >
                <p className="text-[10px] leading-tight text-white/75">
                  {fullDate.format(active.time)}
                </p>
                <p className="text-xs leading-snug font-bold text-white tabular-nums">
                  {usd.format(active.price)}
                </p>
              </div>
            )}
          </div>

          <p aria-live="polite" className="sr-only">
            {active
              ? `${fullDate.format(active.time)}: ${usd.format(active.price)}`
              : `${metal.name} ${usd.format(currentPrice)}, ${changePct > 0 ? "up" : changePct < 0 ? "down" : "unchanged"} ${Math.abs(changePct).toFixed(2)} percent over ${range === "All" ? "all available data" : range}.`}
          </p>
        </div>
      </div>
    </section>
  );
}
