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
 * Top-of-page metal prices. Shows the interactive history chart when the price
 * API returns a historical series; otherwise falls back to the latest-price
 * strip. If no genuine price can be shown at all it says so, rather than
 * inventing data or disappearing without explanation.
 */
export default async function MetalPriceChart() {
  if (!hasMetalPriceApiKey()) {
    console.warn("[metal-prices] METAL_PRICE_API_KEY is not set: no metal prices can be shown.");
    return <PricesUnavailable />;
  }

  const chart = await getMetalChartData();
  if (chart) return <MetalPriceChartClient data={chart} />;

  const metals = await getMetalPrices();
  if (metals.length === 0) {
    console.warn("[metal-prices] The price API returned no latest prices and no history.");
    return <PricesUnavailable />;
  }

  console.warn(
    "[metal-prices] No historical series available: showing the latest-price strip instead of the chart."
  );
  return <InteractiveTickerStrip metals={metals} />;
}
