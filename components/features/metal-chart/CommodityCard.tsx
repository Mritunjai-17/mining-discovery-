"use client";

import {
  formatSignedPct,
  sparklinePath,
  usdFormatter,
  type PricePoint,
  type Range,
} from "./chart-utils";

interface CommodityCardProps {
  symbol: string;
  name: string;
  unit: string;
  currentPrice: number;
  pctChange: number;
  points: PricePoint[];
  range: Range;
  selected: boolean;
  onSelect: () => void;
}

const SPARKLINE_W = 48;
const SPARKLINE_H = 18;

export default function CommodityCard({
  symbol,
  name,
  unit,
  currentPrice,
  pctChange,
  points,
  range,
  selected,
  onSelect,
}: CommodityCardProps) {
  const isPositive = pctChange > 0;
  const isNegative = pctChange < 0;
  const changeClass = isPositive ? "mc-positive" : isNegative ? "mc-negative" : "mc-muted";
  const sparkStroke = isPositive
    ? "var(--mc-positive)"
    : isNegative
      ? "var(--mc-negative)"
      : "var(--mc-muted)";
  const sparkD = sparklinePath(points, SPARKLINE_W, SPARKLINE_H);
  const cleanUnit = unit.replace(/^\s*\/\s*/, "");

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`group flex min-w-0 flex-col justify-between rounded-lg border px-3 py-2 text-left transition-colors duration-200 ${
        selected ? "mc-card-selected" : "mc-card"
      }`}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <div className="flex min-w-0 items-baseline gap-1.5">
          <span className="truncate text-xs font-bold tracking-tight sm:text-sm">{name}</span>
          <span className="mc-muted text-[11px] font-semibold tracking-wide uppercase">
            {symbol}
          </span>
        </div>

        {sparkD && (
          <svg
            width={SPARKLINE_W}
            height={SPARKLINE_H}
            viewBox={`0 0 ${SPARKLINE_W} ${SPARKLINE_H}`}
            aria-hidden="true"
            className="hidden shrink-0 sm:block"
          >
            <path
              d={sparkD}
              fill="none"
              stroke={selected ? "var(--mc-gold)" : sparkStroke}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>

      <div className="mt-1 flex w-full flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <div className="flex min-w-0 items-baseline gap-1">
          <span className="text-sm font-bold tracking-tight tabular-nums sm:text-base">
            {usdFormatter.format(currentPrice)}
          </span>
          <span className="mc-muted text-[10px] font-medium">USD/{cleanUnit}</span>
        </div>

        <span className={`text-xs font-semibold tabular-nums ${changeClass}`}>
          {formatSignedPct(pctChange)}
          <span className="mc-muted ml-1 text-[10px] font-normal">{range}</span>
        </span>
      </div>
    </button>
  );
}
