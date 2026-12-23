import Link from "next/link";
import { getMetalPrices } from "@/services/api/metal-prices";
import type { MetalPrice } from "@/services/api/metal-prices";

export default async function Ticker() {
  const metals = await getMetalPrices();

  if (metals.length === 0) return null;

  return (
    <div
      aria-label="Commodity market prices"
      className="border-editorial-border h-10 w-full border-b bg-white"
    >
      <div className="homepage-container flex h-full items-center justify-between gap-4">
        <div className="scrollbar-hide flex min-w-0 flex-1 items-center gap-5 overflow-x-auto overscroll-x-contain">
          {metals.map((metal, index) => (
            <MetalItem key={metal.symbol} metal={metal} showDivider={index < metals.length - 1} />
          ))}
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
  );
}

function MetalItem({ metal, showDivider }: { metal: MetalPrice; showDivider: boolean }) {
  const isUp = metal.direction === "up";
  const isDown = metal.direction === "down";

  const changeColor = isUp ? "text-emerald-700" : isDown ? "text-red-700" : "text-editorial-meta";

  return (
    <div
      className={`flex shrink-0 items-center gap-1.5 text-xs whitespace-nowrap ${
        showDivider ? "border-editorial-border border-r pr-5" : ""
      } ${!metal.live ? "opacity-60" : ""}`}
    >
      <span aria-hidden="true" className={`text-[10px] leading-none ${changeColor}`}>
        {isUp ? "▲" : isDown ? "▼" : "—"}
      </span>
      <span className="text-editorial-text font-bold">{metal.name}</span>
      <span className="text-editorial-text font-medium tabular-nums">{metal.price}</span>
      <span className="text-editorial-meta text-[11px]">{metal.unit}</span>
      {metal.live && metal.changePercent && (
        <span className={`font-semibold tabular-nums ${changeColor}`}>{metal.changePercent}</span>
      )}
    </div>
  );
}
