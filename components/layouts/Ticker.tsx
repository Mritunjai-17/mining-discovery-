import { getMetalPrices } from "@/services/api/metal-prices";
import InteractiveTickerStrip from "./InteractiveTickerStrip";

export default async function Ticker() {
  const metals = await getMetalPrices();

  if (metals.length === 0) return null;

  return <InteractiveTickerStrip metals={metals} />;
}
