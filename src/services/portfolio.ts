import type { Holding } from "../types";
import { formatUsdScaled, multiplyBalanceByPrice, scaledToNumber } from "../lib/decimal";

export function calculatePortfolio(
  input: Holding[],
  eurUsd: string | null,
): { holdings: Holding[]; totalUsd: string; pricedValueUsd: string; hasUnpricedAssets: boolean } {
  const holdings = input.map(holding => {
    let priceUsd: string | null = null;
    if (holding.asset.referencePrice === "usd-one") priceUsd = "1.00000000";
    if (holding.asset.referencePrice === "eur-usd") priceUsd = eurUsd;
    if (priceUsd === null) return { ...holding, priceUsd: null, valueUsd: null, allocation: null };
    const value = multiplyBalanceByPrice(holding.rawBalance, holding.asset.decimals, priceUsd);
    return { ...holding, priceUsd, valueUsd: formatUsdScaled(value, 8), allocation: null };
  });
  const total = holdings.reduce((sum, holding) => sum + (holding.valueUsd === null ? 0n : BigInt(holding.valueUsd.replace(".", "").padEnd(16, "0"))), 0n);
  const priced = holdings.filter(holding => holding.valueUsd !== null);
  const pricedTotal = priced.reduce((sum, holding) => sum + BigInt(holding.valueUsd!.replace(".", "").padEnd(16, "0")), 0n);
  const withAllocation = holdings.map(holding => {
    if (holding.valueUsd === null || pricedTotal === 0n) return holding;
    const value = BigInt(holding.valueUsd.replace(".", "").padEnd(16, "0"));
    return { ...holding, allocation: Number((value * 1_000_000n) / pricedTotal) / 10_000 };
  });
  return {
    holdings: withAllocation,
    totalUsd: formatUsdScaled(total, 2),
    pricedValueUsd: formatUsdScaled(pricedTotal, 2),
    hasUnpricedAssets: holdings.some(holding => holding.valueUsd === null && holding.rawBalance > 0n),
  };
}

export function formatAllocation(value: number | null): string {
  return value === null ? "—" : `${value.toFixed(1)}%`;
}