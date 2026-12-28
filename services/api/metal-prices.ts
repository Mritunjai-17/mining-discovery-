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
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// Fetches USD-denominated rates for the free precious metals from a given
// metalpriceapi.com path ("latest" or a "YYYY-MM-DD" historical date).
// Cached for 24h so the two daily calls (latest + yesterday) stay well within
// the free plan's 100 requests/month limit.
async function fetchRates(path: string, apiKey: string): Promise<Record<string, number> | null> {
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
      change: rawChange !== null ? (rawChange >= 0 ? "+" : "") + formatPrice(rawChange) : null,
      changePercent: pct !== null ? (pct >= 0 ? "+" : "") + pct.toFixed(2) + "%" : null,
      direction:
        rawChange === null ? "neutral" : rawChange > 0 ? "up" : rawChange < 0 ? "down" : "neutral",
    } satisfies MetalPrice;
  }).filter((m): m is MetalPrice => m !== null);
}

/* ────────────────────────────────────────────────────────────────────────────
 * Historical series for the metal price chart
 * ──────────────────────────────────────────────────────────────────────────── */

export interface MetalChartSeries {
  symbol: string;
  name: string;
  unit: string;
  /** USD price per date in `MetalChartData.dates`; null where the API had no value. */
  prices: (number | null)[];
  /** Latest available USD price, or null when the "latest" call failed. */
  current: number | null;
}

export interface MetalChartData {
  /** Ascending YYYY-MM-DD dates shared by every series. */
  dates: string[];
  metals: MetalChartSeries[];
  /** Human-readable market data provider label for attribution. */
  sourceLabel?: string;
}

interface MetalTimeframeResponse {
  success?: boolean;
  error?: { statusCode?: number; message?: string };
  // Keyed by date, then by "USD<SYMBOL>" (USD price) and/or "<SYMBOL>" (units per USD).
  rates?: Record<string, Record<string, number>>;
}

// Symbols shown in the chart, in display order.
const CHART_SYMBOLS = ["XAU", "XAG", "XPT", "XPD"];

// How many full calendar years of history to request before the rolling year.
const CHART_HISTORY_YEARS = 5;

const DAY_MS = 24 * 60 * 60 * 1000;
const THIRTY_DAYS_S = 30 * 24 * 60 * 60;

// metalpriceapi.com's "timeframe" endpoint returns one rate set per day for a
// date range of at most 365 days.
async function fetchTimeframe(
  start: string,
  end: string,
  apiKey: string,
  revalidate: number
): Promise<Record<string, Record<string, number>> | null> {
  try {
    const res = await fetch(
      `${API_BASE}/timeframe?api_key=${apiKey}&start_date=${start}&end_date=${end}&base=USD&currencies=${CHART_SYMBOLS.join(",")}`,
      { next: { revalidate } }
    );

    const json = (await res.json().catch(() => null)) as MetalTimeframeResponse | null;
    if (!res.ok || !json?.success || !json.rates) {
      // Say exactly why history is missing (the URL is never logged: it holds the key).
      console.warn(
        `[metal-prices] History ${start}..${end} unavailable: HTTP ${res.status}` +
          (json?.error ? `, provider code ${json.error.statusCode}: ${json.error.message}` : "")
      );
      return null;
    }

    return json.rates;
  } catch (error) {
    console.warn(
      `[metal-prices] History ${start}..${end} request failed: ${error instanceof Error ? error.name : "unknown error"}`
    );
    return null;
  }
}

/** Whether a price API key is configured (never exposes the key itself). */
export function hasMetalPriceApiKey(): boolean {
  return Boolean(process.env.METAL_PRICE_API_KEY);
}

function usdPrice(rates: Record<string, number> | undefined, symbol: string): number | null {
  if (!rates) return null;
  const direct = rates[`USD${symbol}`];
  if (direct > 0) return Math.round(direct * 100) / 100;
  const inverse = rates[symbol];
  if (inverse > 0) return Math.round((1 / inverse) * 100) / 100;
  return null;
}

/**
 * Daily history for the chart metals, straight from metalpriceapi.com.
 *
 * Request budget (free plan: 100/month): the rolling last-365-days window is
 * refreshed once a day, and each earlier calendar year uses a fixed URL cached
 * for 30 days, so history costs about one request a day plus a handful a month.
 *
 * Returns null when the plan does not serve history, so callers can fall back
 * instead of showing invented data.
 */
async function getProviderChartData(apiKey: string): Promise<MetalChartData | null> {
  const now = new Date();
  const thisYear = now.getUTCFullYear();

  const olderYears = Array.from({ length: CHART_HISTORY_YEARS }, (_, i) => thisYear - 1 - i);

  const [latest, recent, ...older] = await Promise.all([
    fetchRates("latest", apiKey),
    fetchTimeframe(utcDateOffset(364), utcDateOffset(0), apiKey, 86400),
    ...olderYears.map((year) => {
      const start = Date.UTC(year, 0, 1);
      // Keep within the 365-day limit in leap years.
      const end = Math.min(Date.UTC(year, 11, 31), start + 364 * DAY_MS);
      return fetchTimeframe(
        new Date(start).toISOString().slice(0, 10),
        new Date(end).toISOString().slice(0, 10),
        apiKey,
        THIRTY_DAYS_S
      );
    }),
  ]);

  // The rolling year is the minimum needed for a meaningful chart.
  if (!recent) return null;

  const byDate = new Map<string, Record<string, number>>();
  for (const window of [...older, recent]) {
    if (!window) continue;
    for (const [date, rates] of Object.entries(window)) byDate.set(date, rates);
  }

  // Daily points for the last year; one point a week (Friday) before that, to
  // keep the payload small on every page.
  const dailyFrom = utcDateOffset(365);
  const dates = [...byDate.keys()]
    .sort()
    .filter((date) => date >= dailyFrom || new Date(`${date}T00:00:00Z`).getUTCDay() === 5);

  const metals = CHART_SYMBOLS.map((symbol): MetalChartSeries => {
    const meta = METAL_META[symbol];
    return {
      symbol,
      name: meta.name,
      unit: meta.unit,
      prices: dates.map((date) => usdPrice(byDate.get(date), symbol)),
      current: usdPrice(latest ?? undefined, symbol),
    };
  }).filter((metal) => metal.prices.filter((p) => p !== null).length >= 2);

  if (metals.length === 0) return null;

  return { dates, metals, sourceLabel: "MetalpriceAPI" };
}

/* ── Keyless source: open daily currency dataset ─────────────────────────── */

// The open "currency-api" dataset (github.com/fawazahmed0/exchange-api, CC0)
// publishes one snapshot per day that includes XAU, XAG, XPT and XPD against
// USD. It needs no key and has no request limit; it is served from a CDN with
// a second host as fallback. Its first snapshot is 2 March 2024.
const OPEN_DATA_HOSTS = [
  (date: string) =>
    `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${date}/v1/currencies/usd.min.json`,
  (date: string) => `https://${date}.currency-api.pages.dev/v1/currencies/usd.min.json`,
];
const OPEN_DATA_START = Date.UTC(2024, 2, 2);
const OPEN_DATA_DAILY_DAYS = 183;
const OPEN_DATA_CONCURRENCY = 16;
const ONE_YEAR_S = 365 * 24 * 60 * 60;

interface OpenDataResponse {
  date?: string;
  usd?: Record<string, number>;
}

// One day's snapshot, as { XAU: units per USD, … }, or null when not published.
async function fetchOpenDataDay(
  date: string,
  daysAgo: number
): Promise<Record<string, number> | null> {
  // Past snapshots never change; the newest ones may not be published yet.
  const revalidate = daysAgo > 2 ? ONE_YEAR_S : 3600;
  for (const url of OPEN_DATA_HOSTS) {
    try {
      const res = await fetch(url(date), { next: { revalidate } });
      if (!res.ok) continue;
      const json = (await res.json()) as OpenDataResponse;
      if (!json.usd || json.date !== date) continue;
      const rates: Record<string, number> = {};
      for (const symbol of CHART_SYMBOLS) {
        const value = json.usd[symbol.toLowerCase()];
        if (value > 0) rates[symbol] = value;
      }
      return rates;
    } catch {
      // try the next host
    }
  }
  return null;
}

async function getOpenChartData(): Promise<MetalChartData | null> {
  const today = Date.parse(`${utcDateOffset(0)}T00:00:00Z`);

  // Daily for the last six months, weekly before that, back to the first snapshot.
  const wanted: { date: string; daysAgo: number }[] = [];
  for (let time = today, daysAgo = 0; time >= OPEN_DATA_START; time -= DAY_MS, daysAgo++) {
    if (daysAgo <= OPEN_DATA_DAILY_DAYS || daysAgo % 7 === 0) {
      wanted.push({ date: new Date(time).toISOString().slice(0, 10), daysAgo });
    }
  }
  wanted.reverse();

  const byDate = new Map<string, Record<string, number>>();
  for (let i = 0; i < wanted.length; i += OPEN_DATA_CONCURRENCY) {
    const batch = wanted.slice(i, i + OPEN_DATA_CONCURRENCY);
    const results = await Promise.all(batch.map((d) => fetchOpenDataDay(d.date, d.daysAgo)));
    results.forEach((rates, j) => {
      if (rates) byDate.set(batch[j].date, rates);
    });
  }

  const dates = [...byDate.keys()].sort();
  if (dates.length < 2) {
    console.warn("[metal-prices] The open price dataset returned no usable history.");
    return null;
  }

  const metals = CHART_SYMBOLS.map((symbol): MetalChartSeries => {
    const meta = METAL_META[symbol];
    const prices = dates.map((date) => usdPrice(byDate.get(date), symbol));
    return {
      symbol,
      name: meta.name,
      unit: meta.unit,
      prices,
      current: prices.findLast((p) => p !== null) ?? null,
    };
  }).filter((metal) => metal.prices.filter((p) => p !== null).length >= 2);

  if (metals.length === 0) return null;

  return { dates, metals, sourceLabel: "Open Currency Dataset (CC0)" };
}

/**
 * Genuine historical prices for the chart. Uses metalpriceapi.com when a key is
 * configured and its plan serves history; otherwise the keyless open dataset.
 * Returns null when neither has data, so callers never show invented prices.
 */
export function getMetalChartData(): Promise<MetalChartData | null> {
  // The series changes once a day, so keep the assembled result in memory for
  // an hour instead of re-reading every cached day on each page render.
  const now = Date.now();
  if (chartMemo && chartMemo.expires > now) return chartMemo.data;

  const data = loadMetalChartData();
  chartMemo = { data, expires: now + CHART_MEMO_MS };
  // Do not hold on to a failure: retry on the next request.
  data.then(
    (result) => {
      if (!result && chartMemo?.data === data) chartMemo = null;
    },
    () => {
      if (chartMemo?.data === data) chartMemo = null;
    }
  );
  return data;
}

const CHART_MEMO_MS = 60 * 60 * 1000;
let chartMemo: { data: Promise<MetalChartData | null>; expires: number } | null = null;

async function loadMetalChartData(): Promise<MetalChartData | null> {
  const apiKey = process.env.METAL_PRICE_API_KEY;
  if (apiKey) {
    const fromProvider = await getProviderChartData(apiKey);
    if (fromProvider) return fromProvider;
  }
  return getOpenChartData();
}
