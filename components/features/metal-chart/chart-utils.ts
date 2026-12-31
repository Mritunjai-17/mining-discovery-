import type { MetalChartSeries } from "@/services/api/metal-prices";

export const RANGES = ["1M", "3M", "6M", "YTD", "1Y", "All"] as const;
export type Range = (typeof RANGES)[number];

export const DAY_MS = 24 * 60 * 60 * 1000;
const RANGE_DAYS: Partial<Record<Range, number>> = {
  "1M": 30,
  "3M": 91,
  "6M": 182,
  "1Y": 365,
};

export interface PricePoint {
  time: number;
  price: number;
}

export interface MetalStats {
  currentPrice: number;
  absChange: number;
  pctChange: number;
  priorClose: number | null;
  periodHigh: number;
  periodLow: number;
  high52w: number;
  low52w: number;
}

export const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const usdWholeFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const fullDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const dayMonthFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export const monthYearFormatter = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function rangeStartTime(range: Range, lastTime: number): number {
  if (range === "All") return -Infinity;
  if (range === "YTD") return Date.UTC(new Date(lastTime).getUTCFullYear(), 0, 1);
  return lastTime - (RANGE_DAYS[range] ?? 365) * DAY_MS;
}

export function extractPoints(dates: string[], metal: MetalChartSeries): PricePoint[] {
  const points: PricePoint[] = [];
  for (let i = 0; i < dates.length; i++) {
    const price = metal.prices[i];
    if (price !== null && price !== undefined) {
      points.push({ time: Date.parse(`${dates[i]}T00:00:00Z`), price });
    }
  }
  return points;
}

export function filterPointsByRange(allPoints: PricePoint[], range: Range): PricePoint[] {
  if (allPoints.length === 0) return [];
  const from = rangeStartTime(range, allPoints[allPoints.length - 1].time);
  const inRange = allPoints.filter((p) => p.time >= from);
  return inRange.length >= 2 ? inRange : allPoints;
}

export function computeMetalStats(
  allPoints: PricePoint[],
  rangePoints: PricePoint[],
  liveCurrent: number | null
): MetalStats | null {
  if (allPoints.length < 2 || rangePoints.length < 2) return null;

  const lastAll = allPoints[allPoints.length - 1];
  const currentPrice = liveCurrent ?? lastAll.price;
  const firstRange = rangePoints[0];

  const absChange = currentPrice - firstRange.price;
  const pctChange = firstRange.price > 0 ? (absChange / firstRange.price) * 100 : 0;
  const priorClose = allPoints.length >= 2 ? allPoints[allPoints.length - 2].price : null;

  const rangeValues = rangePoints.map((p) => p.price);
  rangeValues.push(currentPrice);
  const periodHigh = Math.max(...rangeValues);
  const periodLow = Math.min(...rangeValues);

  const yearCutoff = lastAll.time - 365 * DAY_MS;
  const yearValues = allPoints.filter((p) => p.time >= yearCutoff).map((p) => p.price);
  yearValues.push(currentPrice);
  const high52w = Math.max(...yearValues);
  const low52w = Math.min(...yearValues);

  return {
    currentPrice,
    absChange,
    pctChange,
    priorClose,
    periodHigh,
    periodLow,
    high52w,
    low52w,
  };
}

/** Computes evenly spaced human-readable axis values covering [min, max]. */
export function niceTicks(min: number, max: number, count: number): number[] {
  const span = max - min || 1;
  const rough = span / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough * 0.7) ?? rough;
  const ticks: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-6; v += step) {
    // Clean floating-point noise from step additions
    ticks.push(Math.round(v * 1e6) / 1e6);
  }
  return ticks;
}

/** Linear SVG polyline path preserving exact historical data without artificial smoothing. */
export function linearPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  return points
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt.x.toFixed(2)},${pt.y.toFixed(2)}`)
    .join("");
}

/** Builds a compact normalized SVG polyline path for mini card sparklines. */
export function sparklinePath(points: PricePoint[], width: number, height: number): string {
  if (points.length < 2) return "";
  // Downsample to max 40 points for crisp micro sparklines without SVG bloat
  const step = Math.max(1, Math.floor(points.length / 40));
  const sampled: PricePoint[] = [];
  for (let i = 0; i < points.length; i += step) sampled.push(points[i]);
  if (sampled[sampled.length - 1] !== points[points.length - 1]) {
    sampled.push(points[points.length - 1]);
  }

  const values = sampled.map((p) => p.price);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const padY = 2;
  const innerH = height - padY * 2;

  return sampled
    .map((pt, i) => {
      const x = (i / (sampled.length - 1)) * width;
      const y = padY + (1 - (pt.price - lo) / span) * innerH;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join("");
}

export function formatSignedPct(pct: number): string {
  const prefix = pct > 0 ? "+" : "";
  return `${prefix}${pct.toFixed(2)}%`;
}

export function formatSignedUsd(amount: number): string {
  if (amount > 0) return `+${usdFormatter.format(amount)}`;
  if (amount < 0) return `-${usdFormatter.format(Math.abs(amount))}`;
  return usdFormatter.format(0);
}

/**
 * Percentage change between the two newest snapshots. Null when they are more
 * than a long weekend apart, so a data gap is never shown as a daily move.
 */
export function computeDailyChange(allPoints: PricePoint[]): number | null {
  const last = allPoints[allPoints.length - 1];
  const prior = allPoints[allPoints.length - 2];
  if (!last || !prior || prior.price <= 0 || last.time - prior.time > 4 * DAY_MS) return null;
  return ((last.price - prior.price) / prior.price) * 100;
}
