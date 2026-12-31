import {
  getMetalChartData,
  getMetalPrices,
  hasMetalPriceApiKey,
  type MetalPrice,
} from "@/services/api/metal-prices";
import MetalPricesPanelClient from "./MetalPricesPanelClient";
import "./metal-chart/metal-chart.css";

/** Latest prices without a chart, for when no source returns any history. */
function LatestPrices({ metals }: { metals: MetalPrice[] }) {
  return (
    <>
      <ul className="py-1">
        {metals.map((metal) => (
          <li key={metal.symbol} className="flex items-center gap-2 px-4 py-2 text-[13px]">
            <span className="min-w-0 flex-1 font-semibold">{metal.name}</span>
            <span className="font-semibold tabular-nums">{metal.price}</span>
            <span
              className={`w-14 text-right text-xs font-semibold tabular-nums ${
                metal.direction === "up"
                  ? "mc-positive"
                  : metal.direction === "down"
                    ? "mc-negative"
                    : "mc-muted"
              }`}
            >
              {metal.changePercent ?? "—"}
            </span>
          </li>
        ))}
      </ul>
      <p role="status" className="mc-muted mc-border border-t px-4 py-3 text-xs">
        Price history is currently unavailable, so no chart is shown.
      </p>
      <p className="mc-muted px-4 pb-3 text-[11px]">Source: MetalpriceAPI</p>
    </>
  );
}

/**
 * Metal prices for the homepage sidebar. Uses real data only: price history
 * when a source has it, otherwise the latest prices, otherwise a plain notice.
 */
export default async function MetalPricesPanel() {
  const chart = await getMetalChartData();
  const latest = !chart && hasMetalPriceApiKey() ? await getMetalPrices() : [];

  return (
    <section
      aria-labelledby="metal-prices-heading"
      className="metal-chart-scope metal-panel overflow-hidden rounded-[4px] border"
    >
      <div className="flex items-baseline justify-between gap-2 px-4 pt-3 pb-1.5">
        <h2 id="metal-prices-heading" className="text-base font-bold tracking-tight">
          Metal Prices
        </h2>
        {(chart || latest.length > 0) && (
          <span className="mc-muted text-[11px]">USD/oz · daily change</span>
        )}
      </div>
      {chart ? (
        <MetalPricesPanelClient data={chart} />
      ) : latest.length > 0 ? (
        <LatestPrices metals={latest} />
      ) : (
        <p role="status" className="mc-muted px-4 pb-3 text-xs">
          Metal prices are temporarily unavailable.
        </p>
      )}
    </section>
  );
}
