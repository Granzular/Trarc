const FX_URL = "https://api.frankfurter.dev/v2/rate/eur/usd";
const FX_CACHE_KEY = "trarc.eurusd.v1";
const CACHE_TTL = 600_000;
const FX_CACHE_TTL = 60_000;
const COINPAPRIKA_BASE = "https://api.coinpaprika.com/v1";

// IDs are explicit provider identities, never inferred from ticker symbols.
const COINPAPRIKA_ASSETS: Record<string, string> = {
  cirbtc: "cirbtc-circle-wrapped-btc",
  audf: "audf-forte-aud",
  mxnb: "mxnb-mxnb",
  qcad: "qcad-stablecorp-qcad",
};
const DISCOVERABLE_ASSETS: Record<string, { searchName: string; acceptedNames: string[]; symbol: string }> = {
  usyc: { searchName: "US Yield Coin", acceptedNames: ["US Yield Coin", "Hashnote US Yield Coin"], symbol: "USYC" },
  gbpa: { searchName: "Agant GBP", acceptedNames: ["Agant GBP"], symbol: "GBPA" },
};
const COINPAPRIKA_CACHE_KEY = "trarc.coinpaprika-assets.v1";
const MARKET_CACHE_KEY = "trarc.market-changes.v2";

type Cache<T> = { value: T; fetchedAt: number };
type CoinPaprikaData = {
  prices: Record<string, string>;
  changes: Record<string, number | null>;
  logos: Record<string, string>;
};

function readCache<T>(key: string, ttl = CACHE_TTL): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Cache<T>;
    return Date.now() - parsed.fetchedAt < ttl ? parsed.value : null;
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify({ value, fetchedAt: Date.now() }));
  } catch {
    // Cache is best-effort.
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`CoinPaprika returned HTTP ${response.status}.`);
  return response.json() as Promise<T>;
}

export async function getEurUsd(): Promise<string> {
  const cached = readCache<string>(FX_CACHE_KEY, FX_CACHE_TTL);
  if (cached && Number(cached) > 0) return cached;

  const response = await fetch(FX_URL, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`FX provider returned HTTP ${response.status}.`);
  const data = await response.json() as { rate?: number };
  if (!data.rate || !Number.isFinite(data.rate) || data.rate <= 0) throw new Error("FX provider returned an invalid EUR/USD rate.");
  const value = data.rate.toFixed(8);
  writeCache(FX_CACHE_KEY, value);
  return value;
}

async function resolveCoinPaprikaId(
  searchName: string,
  acceptedNames: string[],
  symbol: string,
): Promise<string | null> {
  try {
    const search = await fetchJson<{
      currencies?: Array<{ id?: string; name?: string; symbol?: string; type?: string }>;
    }>(`${COINPAPRIKA_BASE}/search?q=${encodeURIComponent(searchName)}&c=currencies`);
    const matches = (search.currencies ?? []).filter(coin =>
      typeof coin.id === "string"
      && typeof coin.name === "string"
      && acceptedNames.some(name => name.toLowerCase() === coin.name!.toLowerCase())
      && coin.symbol?.toUpperCase() === symbol.toUpperCase()
    );
    return matches.length === 1 ? matches[0].id! : null;
  } catch {
    return null;
  }
}

async function fetchCoinPaprikaData(): Promise<CoinPaprikaData> {
  const cached = readCache<CoinPaprikaData>(COINPAPRIKA_CACHE_KEY);
  if (cached) return cached;

  const resolvedAssets: Record<string, string> = { ...COINPAPRIKA_ASSETS };
  for (const [assetId, identity] of Object.entries(DISCOVERABLE_ASSETS)) {
    const coinId = await resolveCoinPaprikaId(identity.searchName, identity.acceptedNames, identity.symbol);
    if (coinId) resolvedAssets[assetId] = coinId;
    await new Promise(resolve => window.setTimeout(resolve, 150));
  }
  const entries = Object.entries(resolvedAssets);
  const tickerResults = await Promise.all(entries.map(async ([assetId, coinId]) => {
    try {
      const ticker = await fetchJson<{
        id?: string;
        quotes?: { USD?: { price?: number; percent_change_24h?: number } };
      }>(`${COINPAPRIKA_BASE}/tickers/${coinId}?quotes=USD`);
      if (ticker.id !== coinId) throw new Error("CoinPaprika returned a mismatched asset identity.");
      const quote = ticker.quotes?.USD;
      return { assetId, coinId, price: quote?.price, change: quote?.percent_change_24h };
    } catch {
      return { assetId, coinId, price: undefined, change: undefined };
    }
  }));
  const logoResults: Array<readonly [string, string | null]> = [];
  for (const [assetId, coinId] of entries) {
    try {
      const metadata = await fetchJson<{ id?: string; name?: string; symbol?: string; logo?: string }>(`${COINPAPRIKA_BASE}/coins/${coinId}`);
      const discoveredIdentity = DISCOVERABLE_ASSETS[assetId];
      const identityMatches = !discoveredIdentity || (
        typeof metadata.name === "string"
        && discoveredIdentity.acceptedNames.some(name => name.toLowerCase() === metadata.name!.toLowerCase())
        && metadata.symbol?.toUpperCase() === discoveredIdentity.symbol
      );
      if (!identityMatches) throw new Error("CoinPaprika metadata did not match the configured asset identity.");
      const logo = metadata.id === coinId && typeof metadata.logo === "string" && metadata.logo.startsWith("https://")
        ? metadata.logo
        : null;
      logoResults.push([assetId, logo]);
    } catch {
      logoResults.push([assetId, null]);
    }
    await new Promise(resolve => window.setTimeout(resolve, 150));
  }

  const prices: Record<string, string> = {};
  const changes: Record<string, number | null> = {};
  for (const result of tickerResults) {
    if (typeof result.price === "number" && Number.isFinite(result.price) && result.price > 0) {
      prices[result.assetId] = result.price.toFixed(12);
    }
    changes[result.assetId] = typeof result.change === "number" && Number.isFinite(result.change) ? result.change : null;
  }
  const logos = Object.fromEntries(logoResults.filter((entry): entry is readonly [string, string] => typeof entry[1] === "string"));
  const data = { prices, changes, logos };
  writeCache(COINPAPRIKA_CACHE_KEY, data);
  return data;
}

let coinPaprikaRequest: Promise<CoinPaprikaData> | null = null;

function getCoinPaprikaData(): Promise<CoinPaprikaData> {
  if (!coinPaprikaRequest) {
    coinPaprikaRequest = fetchCoinPaprikaData().finally(() => {
      coinPaprikaRequest = null;
    });
  }
  return coinPaprikaRequest;
}

export async function getPrices(): Promise<{
  eurUsd: string | null;
  assetPrices: Record<string, string>;
  assetLogos: Record<string, string>;
  error?: string;
}> {
  const [eurResult, paprikaResult] = await Promise.allSettled([getEurUsd(), getCoinPaprikaData()]);
  const paprika = paprikaResult.status === "fulfilled" ? paprikaResult.value : { prices: {}, changes: {}, logos: {} };
  return {
    eurUsd: eurResult.status === "fulfilled" ? eurResult.value : null,
    assetPrices: paprika.prices,
    assetLogos: paprika.logos,
    ...(eurResult.status === "rejected" ? { error: eurResult.reason instanceof Error ? eurResult.reason.message : "Price retrieval failed." } : {}),
  };
}

const MARKET_TICKER_URLS = {
  usdc: "https://api.coinpaprika.com/v1/tickers/usdc-usd-coin?quotes=USD",
  eurc: "https://api.coinpaprika.com/v1/tickers/euroc-euro-coin?quotes=USD",
  usdt: "https://api.coinpaprika.com/v1/tickers/usdt-tether?quotes=USD",
};

export async function getMarketChanges(): Promise<Record<string, number | null>> {
  const cached = readCache<Record<string, number | null>>(MARKET_CACHE_KEY);
  if (cached) return cached;

  const baseRequests = Object.values(MARKET_TICKER_URLS).map(async url => {
    try {
      const data = await fetchJson<{ quotes?: { USD?: { percent_change_24h?: number } } }>(url);
      const change = data.quotes?.USD?.percent_change_24h;
      return typeof change === "number" && Number.isFinite(change) ? change : null;
    } catch {
      return null;
    }
  });
  const [coinPaprika, baseResults] = await Promise.all([
    getCoinPaprikaData().catch(() => ({ prices: {}, changes: {}, logos: {} })),
    Promise.all(baseRequests),
  ]);
  const values: Record<string, number | null> = {
    "usdc-native": baseResults[0],
    wusdc: baseResults[0],
    eurc: baseResults[1],
    usdt: baseResults[2],
    ...coinPaprika.changes,
  };
  writeCache(MARKET_CACHE_KEY, values);
  return values;
}


export type AssetPricePoint = { timestamp: string; price: number };

const HISTORY_CACHE_TTL = 60 * 60 * 1000;
const HISTORY_CACHE_PREFIX = "trarc.asset-history.v2.";
const HISTORY_IDS: Record<string, string> = {
  "usdc-native": "usdc-usd-coin",
  wusdc: "usdc-usd-coin",
  eurc: "euroc-euro-coin",
  usdt: "usdt-tether",
  cirbtc: "cirbtc-circle-wrapped-btc",
  audf: "audf-forte-aud",
  mxnb: "mxnb-mxnb",
  qcad: "qcad-stablecorp-qcad",
};

export async function getAssetPriceHistory(assetId: string): Promise<AssetPricePoint[]> {
  const cacheKey = HISTORY_CACHE_PREFIX + assetId;
  const cached = readCache<AssetPricePoint[]>(cacheKey, HISTORY_CACHE_TTL);
  if (cached?.length) return cached;

  let coinId: string | undefined = HISTORY_IDS[assetId];
  if (!coinId && DISCOVERABLE_ASSETS[assetId]) {
    const identity = DISCOVERABLE_ASSETS[assetId];
    coinId = await resolveCoinPaprikaId(identity.searchName, identity.acceptedNames, identity.symbol) ?? undefined;
  }
  if (!coinId) throw new Error("Historical market data is not available for this asset.");

  const today = new Date();
  const start = new Date(today);
  const end = new Date(today);
  end.setUTCDate(end.getUTCDate() + 1);
  start.setUTCDate(start.getUTCDate() - 6);
  const date = (value: Date) => value.toISOString().slice(0, 10);
  const query = new URLSearchParams({
    start: date(start),
    end: date(end),
    interval: "1d",
  });
  const rows = await fetchJson<Array<{ timestamp?: string; price?: number }>>(
    `${COINPAPRIKA_BASE}/tickers/${coinId}/historical?${query.toString()}`,
  );
  const points = rows
    .filter(row => typeof row.timestamp === "string" && typeof row.price === "number" && Number.isFinite(row.price) && row.price > 0)
    .map(row => ({ timestamp: row.timestamp!, price: row.price! }))
    .sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
  if (points.length < 2) throw new Error("There is not enough historical market data to display this chart.");
  writeCache(cacheKey, points);
  return points;
}
