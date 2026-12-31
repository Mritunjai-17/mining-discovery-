"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import {
  DAY_MS,
  dayMonthFormatter,
  formatSignedPct,
  fullDateFormatter,
  linearPath,
  monthYearFormatter,
  niceTicks,
  usdFormatter,
  usdWholeFormatter,
  type PricePoint,
  type Range,
} from "./chart-utils";

export interface CompareSeriesItem {
  symbol: string;
  name: string;
  colorVar: string;
  isPrimary: boolean;
  points: { time: number; pct: number; price: number }[];
}

interface MetalPlotSvgProps {
  metalName: string;
  metalUnit: string;
  points: PricePoint[];
  currentPrice: number;
  range: Range;
  compareMode: boolean;
  compareSeries: CompareSeriesItem[];
  activeIndex: number | null;
  onActiveIndexChange: (index: number | null) => void;
  /** Sidebar size: shorter plot, thinner line and fewer gridlines. */
  compact?: boolean;
}

const PAD_TOP = 10;
const PAD_LEFT = 2;
const AXIS_BOTTOM = 22;

export default function MetalPlotSvg({
  metalName,
  metalUnit,
  points,
  currentPrice,
  range,
  compareMode,
  compareSeries,
  activeIndex,
  onActiveIndexChange,
  compact = false,
}: MetalPlotSvgProps) {
  const gradientId = useId();
  const plotRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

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

  if (points.length < 2) return null;

  const first = points[0];
  const last = points[points.length - 1];
  const cleanUnit = metalUnit.replace(/^\s*\/\s*/, "");

  const width = size?.width ?? 0;
  const height = size?.height ?? 0;
  const axisRight = width < 480 ? 58 : 70;
  const plotW = Math.max(width - axisRight - PAD_LEFT, 1);
  const plotH = Math.max(height - AXIS_BOTTOM - PAD_TOP, 1);
  const baseY = PAD_TOP + plotH;
  const span = last.time - first.time || 1;
  const xOf = (time: number) => PAD_LEFT + ((time - first.time) / span) * plotW;

  // Domain bounds
  let yMin: number;
  let yMax: number;
  if (compareMode && compareSeries.length > 0) {
    const allPct = compareSeries.flatMap((s) => s.points.map((p) => p.pct));
    const lo = Math.min(0, ...allPct);
    const hi = Math.max(0, ...allPct);
    const pad = (hi - lo || 2) * 0.14;
    yMin = lo - pad;
    yMax = hi + pad;
  } else {
    const prices = points.map((p) => p.price);
    const lo = Math.min(...prices, currentPrice);
    const hi = Math.max(...prices, currentPrice);
    const pad = (hi - lo || hi * 0.01 || 1) * 0.14;
    yMin = lo - pad;
    yMax = hi + pad;
  }

  const yOf = (val: number) => PAD_TOP + (1 - (val - yMin) / (yMax - yMin || 1)) * plotH;

  // Primary series coordinates
  const coords = points.map((p) => ({
    x: xOf(p.time),
    y: yOf(compareMode ? ((p.price - first.price) / (first.price || 1)) * 100 : p.price),
  }));

  const linePath = linearPath(coords);
  const areaPath =
    !compareMode && coords.length >= 2
      ? `${linePath}L${coords[coords.length - 1].x.toFixed(2)},${baseY}L${coords[0].x.toFixed(2)},${baseY}Z`
      : "";

  const currentY = compareMode ? null : yOf(currentPrice);

  const rawTicks = niceTicks(yMin, yMax, compact ? 2 : 4).filter(
    (v) => yOf(v) > PAD_TOP + 8 && yOf(v) < baseY - 6
  );
  const yTicks = rawTicks.length > 5 ? rawTicks.filter((_, i) => i % 2 === 0) : rawTicks;
  const wholeDollars =
    !compareMode && yTicks.every((v) => Number.isInteger(v)) && yMax - yMin >= 10;

  const xTickCount = width < 480 ? 3 : width < 820 ? 4 : 6;
  const longRange = span > 200 * DAY_MS;
  const xTicks = Array.from({ length: xTickCount }, (_, i) => {
    const time = first.time + (span * i) / (xTickCount - 1);
    return { time, x: xOf(time) };
  });

  const safeIndex = activeIndex !== null ? Math.min(activeIndex, points.length - 1) : null;
  const active = safeIndex !== null ? points[safeIndex] : null;
  const activeCoord = safeIndex !== null ? coords[safeIndex] : null;
  const activePct =
    active && first.price > 0 ? ((active.price - first.price) / first.price) * 100 : 0;

  const nearestIndex = (clientX: number) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || coords.length === 0) return null;
    const x = clientX - rect.left;
    let best = 0;
    let bestDistance = Infinity;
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

  const onPointer = (e: PointerEvent<HTMLDivElement>) =>
    onActiveIndexChange(nearestIndex(e.clientX));

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const lastIndex = points.length - 1;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const step = e.key === "ArrowLeft" ? -1 : 1;
      const next = Math.max(0, Math.min(lastIndex, (safeIndex ?? lastIndex + 1) + step));
      onActiveIndexChange(next);
    } else if (e.key === "Home") {
      e.preventDefault();
      onActiveIndexChange(0);
    } else if (e.key === "End") {
      e.preventDefault();
      onActiveIndexChange(lastIndex);
    } else if (e.key === "Escape") {
      onActiveIndexChange(null);
    }
  };

  const tooltipWidth = compareMode ? 192 : 160;
  const tooltipHeight = compareMode ? 96 : 64;
  const tooltipLeft = activeCoord
    ? activeCoord.x + 12 + tooltipWidth <= width - axisRight
      ? activeCoord.x + 12
      : Math.max(4, activeCoord.x - tooltipWidth - 12)
    : 0;
  const tooltipTop = activeCoord
    ? Math.max(PAD_TOP, Math.min(activeCoord.y - tooltipHeight / 2, baseY - tooltipHeight - 4))
    : 0;
  const pillY = currentY !== null ? Math.max(PAD_TOP, Math.min(currentY - 9, baseY - 18)) : 0;

  return (
    <div
      ref={plotRef}
      role="group"
      tabIndex={0}
      aria-label={`${metalName} price chart, ${fullDateFormatter.format(first.time)} to ${fullDateFormatter.format(last.time)}. Use the left and right arrow keys to inspect historical prices.`}
      onPointerMove={onPointer}
      onPointerDown={onPointer}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") onActiveIndexChange(null);
      }}
      onKeyDown={onKeyDown}
      onBlur={() => onActiveIndexChange(null)}
      className={`focus-visible:outline-brand-gold relative w-full cursor-crosshair touch-pan-y select-none focus-visible:outline-2 focus-visible:outline-offset-2 ${
        compact ? "h-36" : "h-40 sm:h-44 lg:h-45"
      }`}
    >
      {!size && (
        <div aria-hidden="true" className="flex h-full w-full flex-col justify-between py-4 pr-16">
          <div className="mc-border h-px w-full border-t border-dashed opacity-70" />
          <div className="mc-border h-px w-full border-t border-dashed opacity-70" />
          <div className="mc-border h-px w-full border-t border-dashed opacity-70" />
          <div className="mc-border h-px w-full border-t border-dashed opacity-70" />
        </div>
      )}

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
              <stop offset="0%" stopColor="var(--mc-gold)" stopOpacity="0.2" />
              <stop offset="100%" stopColor="var(--mc-gold)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Horizontal gridlines & Y-axis ticks */}
          {yTicks.map((value) => {
            const y = yOf(value);
            const overlapsCurrent = currentY !== null && Math.abs(y - currentY) < 15;
            return (
              <g key={value}>
                <line
                  x1={PAD_LEFT}
                  x2={PAD_LEFT + plotW}
                  y1={y}
                  y2={y}
                  stroke="var(--mc-border)"
                  strokeWidth="1"
                />
                {!overlapsCurrent && (
                  <text
                    x={PAD_LEFT + plotW + 8}
                    y={y}
                    dominantBaseline="middle"
                    fill="var(--mc-muted)"
                    className="text-[11px] tabular-nums"
                  >
                    {compareMode
                      ? formatSignedPct(value)
                      : wholeDollars
                        ? usdWholeFormatter.format(value)
                        : usdFormatter.format(value)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Compare mode 0% baseline */}
          {compareMode && yOf(0) >= PAD_TOP && yOf(0) <= baseY && (
            <line
              x1={PAD_LEFT}
              x2={PAD_LEFT + plotW}
              y1={yOf(0)}
              y2={yOf(0)}
              stroke="var(--mc-muted)"
              strokeOpacity="0.45"
              strokeDasharray="3 3"
            />
          )}

          {/* Area fill & series lines */}
          {!compareMode && areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}

          {compareMode
            ? compareSeries.map((series) => {
                const seriesCoords = series.points.map((pt) => ({
                  x: xOf(pt.time),
                  y: yOf(pt.pct),
                }));
                return (
                  <path
                    key={series.symbol}
                    d={linearPath(seriesCoords)}
                    fill="none"
                    stroke={series.colorVar}
                    strokeWidth={series.isPrimary ? "2" : "1.5"}
                    strokeOpacity={series.isPrimary ? 1 : 0.78}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                );
              })
            : linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="var(--mc-gold)"
                  strokeWidth={compact ? 1.5 : 2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}

          {/* Current-price horizontal reference indicator & right-axis pill */}
          {!compareMode && currentY !== null && (
            <g>
              <line
                x1={PAD_LEFT}
                x2={PAD_LEFT + plotW}
                y1={currentY}
                y2={currentY}
                stroke="var(--mc-gold)"
                strokeOpacity="0.65"
                strokeDasharray="3 3"
              />
              {coords.length > 0 && (
                <circle
                  cx={coords[coords.length - 1].x}
                  cy={coords[coords.length - 1].y}
                  r="3"
                  fill="var(--mc-gold)"
                />
              )}
              <rect
                x={PAD_LEFT + plotW + 4}
                y={pillY}
                width={axisRight - 6}
                height={18}
                rx={4}
                fill="var(--mc-black)"
              />
              <text
                x={PAD_LEFT + plotW + 8}
                y={pillY + 9.5}
                dominantBaseline="middle"
                fill="var(--mc-bg)"
                className="text-[10px] font-semibold tabular-nums"
              >
                {currentPrice >= 1000
                  ? usdWholeFormatter.format(currentPrice)
                  : usdFormatter.format(currentPrice)}
              </text>
            </g>
          )}

          {/* Date X-axis */}
          {xTicks.map((tick, i) => (
            <text
              key={tick.time}
              x={tick.x}
              y={height - 5}
              textAnchor={i === 0 ? "start" : i === xTicks.length - 1 ? "end" : "middle"}
              fill="var(--mc-muted)"
              className="text-[11px]"
            >
              {longRange
                ? monthYearFormatter.format(tick.time)
                : dayMonthFormatter.format(tick.time)}
            </text>
          ))}

          {/* Interactive crosshair */}
          {activeCoord && (
            <g>
              <line
                x1={activeCoord.x}
                x2={activeCoord.x}
                y1={PAD_TOP}
                y2={baseY}
                stroke="var(--mc-black)"
                strokeOpacity="0.3"
                strokeDasharray="3 3"
              />
              <line
                x1={PAD_LEFT}
                x2={PAD_LEFT + plotW}
                y1={activeCoord.y}
                y2={activeCoord.y}
                stroke="var(--mc-black)"
                strokeOpacity="0.2"
                strokeDasharray="3 3"
              />
              <circle
                cx={activeCoord.x}
                cy={activeCoord.y}
                r="4.5"
                fill="var(--mc-gold)"
                stroke="var(--mc-bg)"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>
      )}

      {/* Floating inspection tooltip */}
      {active && activeCoord && size && (
        <div
          className={`mc-border pointer-events-none absolute z-10 rounded-md border bg-white px-2.5 py-1.5 shadow-md ${
            compareMode ? "w-48" : "w-40"
          }`}
          style={{ left: tooltipLeft, top: tooltipTop }}
        >
          <p className="mc-muted text-[10px] font-medium">
            {fullDateFormatter.format(active.time)}
          </p>

          {compareMode ? (
            <div className="mt-1 space-y-0.5">
              {compareSeries.map((series) => {
                const pt =
                  series.points.find((p) => p.time === active.time) ??
                  series.points[Math.min(safeIndex ?? 0, series.points.length - 1)];
                if (!pt) return null;
                return (
                  <div
                    key={series.symbol}
                    className="flex items-center justify-between gap-2 text-[11px] tabular-nums"
                  >
                    <span className="font-semibold">{series.symbol}</span>
                    <span
                      className={
                        pt.pct > 0
                          ? "mc-positive font-semibold"
                          : pt.pct < 0
                            ? "mc-negative font-semibold"
                            : "mc-muted"
                      }
                    >
                      {formatSignedPct(pt.pct)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-0.5">
              <p className="text-xs font-bold tabular-nums">
                {usdFormatter.format(active.price)}{" "}
                <span className="mc-muted text-[10px] font-normal">/{cleanUnit}</span>
              </p>
              <p
                className={`text-[11px] font-semibold tabular-nums ${
                  activePct > 0 ? "mc-positive" : activePct < 0 ? "mc-negative" : "mc-muted"
                }`}
              >
                {formatSignedPct(activePct)}{" "}
                <span className="mc-muted text-[10px] font-normal">vs {range} start</span>
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
