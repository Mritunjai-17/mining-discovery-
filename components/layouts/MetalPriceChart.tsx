import {
  getMetalChartData,
  getMetalPrices,
  hasMetalPriceApiKey,
} from "@/services/api/metal-prices";
import MetalPriceChartClient from "@/components/features/MetalPriceChartClient";
import InteractiveTickerStrip from "./InteractiveTickerStrip";

function PricesUnavailable() {
  return (
    <section
      aria-label="Precious Metals Market"
      className="border-editorial-border w-full border-b bg-white"
    >
      <div className="homepage-container flex flex-wrap items-center justify-between gap-2 py-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-brand-navy font-bold">Precious Metals Market</span>
          <span aria-hidden="true" className="text-editorial-meta">
            ·
          </span>
          <span className="text-editorial-secondary">
            Market pricing is temporarily unavailable.
          </span>
        </div>
        <span className="text-editorial-meta text-[11px] font-medium">
          No synthetic fallback prices displayed
        </span>
      </div>
    </section>
  );
}

/**
 * Top-of-page metal prices. Shows the interactive history chart from genuine
 * historical data (the price API when configured, otherwise the open dataset).
 * Without history it falls back to the latest-price strip, and if no genuine
 * price can be shown at all it says so rather than inventing data.
 */
export default async function MetalPriceChart() {
  const chart = await getMetalChartData();
  if (chart) return <MetalPriceChartClient data={chart} />;

  const metals = hasMetalPriceApiKey() ? await getMetalPrices() : [];
  if (metals.length === 0) {
    console.warn("[metal-prices] No historical or latest prices available from any source.");
    return <PricesUnavailable />;
  }

  console.warn(
    "[metal-prices] No historical series available: showing the latest-price strip instead of the chart."
  );
  return <InteractiveTickerStrip metals={metals} />;
}
