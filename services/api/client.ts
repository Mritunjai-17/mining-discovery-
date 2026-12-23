const STRAPI_URL = process.env.STRAPI_API_URL || "http://localhost:1337";
const STRAPI_TOKEN = process.env.STRAPI_API_TOKEN;

interface FetchOptions {
  params?: Record<string, string | number | boolean>;
  next?: NextFetchRequestConfig;
}

/** Returns Authorization header only when a token is configured */
function authHeaders(): Record<string, string> {
  if (!STRAPI_TOKEN) return {};
  return { Authorization: `Bearer ${STRAPI_TOKEN}` };
}

export async function strapiGet<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const url = new URL(`${STRAPI_URL}/api${path}`);

  if (options.params) {
    Object.entries(options.params).forEach(([key, value]) => {
      url.searchParams.set(key, String(value));
    });
  }

  const res = await fetch(url.toString(), {
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    next: options.next ?? { revalidate: 60 },
    // The root layout awaits several of these before the shell can stream;
    // without a timeout a hung Strapi holds every page hostage indefinitely.
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    throw new Error(`Strapi API error: ${res.status} on ${path}`);
  }

  return res.json() as Promise<T>;
}

export async function strapiPost<T>(
  path: string,
  body: Record<string, unknown>,
  options: FetchOptions = {}
): Promise<T> {
  const url = new URL(`${STRAPI_URL}/api${path}`);

  if (options.params) {
    Object.entries(options.params).forEach(([key, value]) => {
      url.searchParams.set(key, String(value));
    });
  }

  const res = await fetch(url.toString(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(body),
    ...(options.next && { next: options.next }),
  });

  if (!res.ok) {
    throw new Error(`Strapi API error: ${res.status} on POST ${path}`);
  }

  return res.json() as Promise<T>;
}

export function getStrapiImageUrl(url: string | null | undefined): string {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  return `${STRAPI_URL}${url}`;
}
