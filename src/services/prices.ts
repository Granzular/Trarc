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

const MARKET_TICKER_URLS = {
  usdc: "https://api.coinpaprika.com/v1/tickers/usdc-usd-coin?quotes=USD",
  eurc: "https://api.coinpaprika.com/v1/tickers/euroc-euro-coin?quotes=USD",
  usdt: "https://api.coinpaprika.com/v1/tickers/usdt-tether?quotes=USD",
};
const MARKET_CACHE_KEY = "trarc.market-changes.v1";
const MARKET_CACHE_TTL = 600_000;

type MarketChangeCache = { values: Record<string, number | null>; fetchedAt: number };

export async function getMarketChanges(): Promise<Record<string, number | null>> {
  try {
    const cached = localStorage.getItem(MARKET_CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as MarketChangeCache;
      if (Date.now() - parsed.fetchedAt < MARKET_CACHE_TTL) return parsed.values;
    }
  } catch {
    // Ignore invalid or unavailable cache.
  }

  try {
    const fetchChange = async (url: string): Promise<number | null> => {
      const response = await fetch(url, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new Error(`Market data provider returned HTTP ${response.status}.`);
      const data = await response.json() as { quotes?: { USD?: { percent_change_24h?: number } } };
      const change = data.quotes?.USD?.percent_change_24h;
      return typeof change === "number" && Number.isFinite(change) ? change : null;
    };
    const [usdCoin, euroCoin, tether] = await Promise.all([
      fetchChange(MARKET_TICKER_URLS.usdc).catch(() => null),
      fetchChange(MARKET_TICKER_URLS.eurc).catch(() => null),
      fetchChange(MARKET_TICKER_URLS.usdt).catch(() => null),
    ]);
    const values = {
      "usdc-native": usdCoin,
      wusdc: usdCoin,
      eurc: euroCoin,
      usdt: tether,
    };
    try {
      localStorage.setItem(MARKET_CACHE_KEY, JSON.stringify({ values, fetchedAt: Date.now() } satisfies MarketChangeCache));
    } catch {
      // Market data remains available for this session.
    }
    return values;
  } catch {
    return { "usdc-native": null, wusdc: null, eurc: null, usdt: null };
  }
}
