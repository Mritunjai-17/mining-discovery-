import { getMetalChartData, getMetalPrices } from "@/services/api/metal-prices";
import MetalPriceChartClient from "@/components/features/MetalPriceChartClient";
import InteractiveTickerStrip from "./InteractiveTickerStrip";

/**
 * Top-of-page metal prices. Shows the interactive history chart when the price
 * API returns a historical series; otherwise falls back to the latest-price
 * strip so genuine prices are still shown and nothing is invented.
 */
export default async function MetalPriceChart() {
  const chart = await getMetalChartData();
  if (chart) return <MetalPriceChartClient data={chart} />;

  const metals = await getMetalPrices();
  if (metals.length === 0) return null;

  return <InteractiveTickerStrip metals={metals} />;
}
