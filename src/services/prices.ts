const FX_URL = "https://api.frankfurter.dev/v2/rate/eur/usd";
const CACHE_KEY = "trarc.eurusd.v1";
const CACHE_TTL = 60_000;

type PriceCache = { value: string; fetchedAt: number };

export async function getEurUsd(): Promise<string> {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as PriceCache;
      if (Date.now() - parsed.fetchedAt < CACHE_TTL && Number(parsed.value) > 0) return parsed.value;
    }
  } catch {
    // Ignore invalid cache and request a fresh rate.
  }

  const response = await fetch(FX_URL, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`FX provider returned HTTP ${response.status}.`);
  const data = await response.json() as { rate?: number };
  const rate = data.rate;
  if (!rate || !Number.isFinite(rate) || rate <= 0) throw new Error("FX provider returned an invalid EUR/USD rate.");
  const value = rate.toFixed(8);
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ value, fetchedAt: Date.now() } satisfies PriceCache));
  } catch {
    // Price caching is best-effort; the rate remains usable for this refresh.
  }
  return value;
}

export async function getPrices(): Promise<{ eurUsd: string | null; error?: string }> {
  try {
    return { eurUsd: await getEurUsd() };
  } catch (error) {
    return { eurUsd: null, error: error instanceof Error ? error.message : "Price retrieval failed." };
  }
}