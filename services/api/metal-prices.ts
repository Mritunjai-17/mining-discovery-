export interface MetalPrice {
  name: string;
  symbol: string;
  element: string;
  atomicNumber: number;
  price: string;
  unit: string;
  bgColor: string;
  textColor: string;
  live: boolean;
  group: "precious" | "industrial" | "rare";
  change: string | null;
  changePercent: string | null;
  direction: "up" | "down" | "neutral";
}

interface MetalPriceApiResponse {
  success?: boolean;
  // metalpriceapi.com returns rates keyed both as "USD<SYMBOL>" (USD price
  // per unit) and "<SYMBOL>" (units per USD). We use the "USD<SYMBOL>" form.
  rates?: Record<string, number>;
}

interface MetalMeta {
  name: string;
  unit: string;
  element: string;
  atomicNumber: number;
  bgColor: string;
  textColor: string;
  free: boolean;
  group: "precious" | "industrial" | "rare";
}

const METAL_META: Record<string, MetalMeta> = {
  /* ── Precious ── */
  XAU: {
    name: "Gold",
    unit: "/ oz",
    element: "Au",
    atomicNumber: 79,
    bgColor: "#D97706",
    textColor: "#FEF3C7",
    free: true,
    group: "precious",
  },
  XAG: {
    name: "Silver",
    unit: "/ oz",
    element: "Ag",
    atomicNumber: 47,
    bgColor: "#6B7280",
    textColor: "#F9FAFB",
    free: true,
    group: "precious",
  },
  XPT: {
    name: "Platinum",
    unit: "/ oz",
    element: "Pt",
    atomicNumber: 78,
    bgColor: "#334155",
    textColor: "#E2E8F0",
    free: true,
    group: "precious",
  },
  XPD: {
    name: "Palladium",
    unit: "/ oz",
    element: "Pd",
    atomicNumber: 46,
    bgColor: "#1E40AF",
    textColor: "#DBEAFE",
    free: true,
    group: "precious",
  },
  /* ── Industrial ── */
  XCU: {
    name: "Copper",
    unit: "/ lb",
    element: "Cu",
    atomicNumber: 29,
    bgColor: "#B45309",
    textColor: "#FEF3C7",
    free: false,
    group: "industrial",
  },
  XAL: {
    name: "Aluminum",
    unit: "/ lb",
    element: "Al",
    atomicNumber: 13,
    bgColor: "#9CA3AF",
    textColor: "#1F2937",
    free: false,
    group: "industrial",
  },
  XNI: {
    name: "Nickel",
    unit: "/ lb",
    element: "Ni",
    atomicNumber: 28,
    bgColor: "#4B5563",
    textColor: "#F9FAFB",
    free: false,
    group: "industrial",
  },
  XZN: {
    name: "Zinc",
    unit: "/ lb",
    element: "Zn",
    atomicNumber: 30,
    bgColor: "#4B5563",
    textColor: "#D1D5DB",
    free: false,
    group: "industrial",
  },
  XPB: {
    name: "Lead",
    unit: "/ lb",
    element: "Pb",
    atomicNumber: 82,
    bgColor: "#374151",
    textColor: "#D1D5DB",
    free: false,
    group: "industrial",
  },
  XSN: {
    name: "Tin",
    unit: "/ lb",
    element: "Sn",
    atomicNumber: 50,
    bgColor: "#6B7280",
    textColor: "#F3F4F6",
    free: false,
    group: "industrial",
  },
  /* ── Rare / Specialty ── */
  XRH: {
    name: "Rhodium",
    unit: "/ oz",
    element: "Rh",
    atomicNumber: 45,
    bgColor: "#1D4ED8",
    textColor: "#DBEAFE",
    free: false,
    group: "rare",
  },
  XIR: {
    name: "Iridium",
    unit: "/ oz",
    element: "Ir",
    atomicNumber: 77,
    bgColor: "#312E81",
    textColor: "#E0E7FF",
    free: false,
    group: "rare",
  },
  XRU: {
    name: "Ruthenium",
    unit: "/ oz",
    element: "Ru",
    atomicNumber: 44,
    bgColor: "#065F46",
    textColor: "#D1FAE5",
    free: false,
    group: "rare",
  },
  XOS: {
    name: "Osmium",
    unit: "/ oz",
    element: "Os",
    atomicNumber: 76,
    bgColor: "#1F2937",
    textColor: "#F3F4F6",
    free: false,
    group: "rare",
  },
};

const API_BASE = "https://api.metalpriceapi.com/v1";

// metalpriceapi.com's free plan only serves the precious metals. The base and
// rare/specialty metals require a paid plan, so we never request them — they
// render as non-live "—" placeholders via fallback handling below. The set of
// fetchable symbols is driven by the `free` flag on each METAL_META entry.
const FREE_SYMBOLS = Object.entries(METAL_META)
  .filter(([, meta]) => meta.free)
  .map(([symbol]) => symbol);

const FREE_SYMBOL_QUERY = FREE_SYMBOLS.join(",");

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

// Returns YYYY-MM-DD for `daysAgo` days before now, in UTC.
function utcDateOffset(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

// Fetches USD-denominated rates for the free precious metals from a given
// metalpriceapi.com path ("latest" or a "YYYY-MM-DD" historical date).
// Cached for 24h so the two daily calls (latest + yesterday) stay well within
// the free plan's 100 requests/month limit.
async function fetchRates(
  path: string,
  apiKey: string
): Promise<Record<string, number> | null> {
  try {
    const res = await fetch(
      `${API_BASE}/${path}?api_key=${apiKey}&base=USD&currencies=${FREE_SYMBOL_QUERY}`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) return null;

    const json: MetalPriceApiResponse = await res.json();
    if (!json.success || !json.rates) return null;

    return json.rates;
  } catch {
    return null;
  }
}

export async function getMetalPrices(): Promise<MetalPrice[]> {
  const apiKey = process.env.METAL_PRICE_API_KEY;
  if (!apiKey) return [];

  const [current, previous] = await Promise.all([
    fetchRates("latest", apiKey),
    fetchRates(utcDateOffset(1), apiKey),
  ]);

  // No live data from the API → show nothing rather than placeholders.
  if (!current) return [];

  // Only the free precious metals return prices; build entries for those and
  // drop any without a live USD price so the ticker shows API data only.
  return FREE_SYMBOLS.map((symbol): MetalPrice | null => {
    const meta = METAL_META[symbol];
    // metalpriceapi.com keys USD prices as "USD<SYMBOL>", e.g. "USDXAU".
    const rateKey = `USD${symbol}`;
    const price = current[rateKey] ?? 0;
    const prev = previous?.[rateKey] ?? 0;

    if (price <= 0) return null;

    const rawChange = prev > 0 ? price - prev : null;
    const pct = rawChange !== null && prev > 0 ? (rawChange / prev) * 100 : null;

    return {
      name: meta.name,
      symbol,
      element: meta.element,
      atomicNumber: meta.atomicNumber,
      price: formatPrice(price),
      unit: meta.unit,
      bgColor: meta.bgColor,
      textColor: meta.textColor,
      live: true,
      group: meta.group,
      change:
        rawChange !== null
          ? (rawChange >= 0 ? "+" : "") + formatPrice(rawChange)
          : null,
      changePercent:
        pct !== null ? (pct >= 0 ? "+" : "") + pct.toFixed(2) + "%" : null,
      direction:
        rawChange === null
          ? "neutral"
          : rawChange > 0
            ? "up"
            : rawChange < 0
              ? "down"
              : "neutral",
    } satisfies MetalPrice;
  }).filter((m): m is MetalPrice => m !== null);
}
