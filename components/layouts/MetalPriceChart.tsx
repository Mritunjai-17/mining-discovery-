import {
  getMetalChartData,
  getMetalPrices,
  hasMetalPriceApiKey,
} from "@/services/api/metal-prices";
import MetalPriceChartClient from "@/components/features/MetalPriceChartClient";
import InteractiveTickerStrip from "./InteractiveTickerStrip";

function PricesUnavailable() {
  return (
    <div
      role="status"
      aria-label="Metal prices"
      className="border-editorial-border w-full border-b bg-white"
    >
      <p className="homepage-container text-editorial-secondary py-2.5 text-xs font-medium">
        <span className="text-brand-navy font-semibold">Metal prices</span> are temporarily
        unavailable.
      </p>
    </div>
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
