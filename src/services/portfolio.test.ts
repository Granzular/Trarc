import { describe, expect, it } from "vitest";
import type { Asset, Holding } from "../types";
import { calculatePortfolio } from "./portfolio";

const usdc: Asset = {
  id: "usdc-native",
  name: "USD Coin",
  symbol: "USDC",
  address: null,
  decimals: 18,
  expectedDecimals: 18,
  balanceType: "native",
  referencePrice: "usd-one",
};

const eurc: Asset = {
  id: "eurc",
  name: "Euro Coin",
  symbol: "EURC",
  address: "0x89b50855aa3be2f677cd6303cec089b5f319d72a",
  decimals: 6,
  expectedDecimals: 6,
  balanceType: "erc20",
  referencePrice: "eur-usd",
};

function holding(asset: Asset, rawBalance: bigint): Holding {
  return {
    asset,
    rawBalance,
    balance: "0",
    priceUsd: null,
    valueUsd: null,
    allocation: null,
  };
}

describe("portfolio calculations", () => {
  it("prices stablecoins and calculates allocation", () => {
    const result = calculatePortfolio([
      holding(usdc, 100n * 10n ** 18n),
      holding(eurc, 50n * 10n ** 6n),
    ], "1.10000000");

    expect(result.totalUsd).toBe("155.00");
    expect(result.holdings[0].allocation).toBeCloseTo(64.516);
    expect(result.holdings[1].allocation).toBeCloseTo(35.484);
    expect(result.hasUnpricedAssets).toBe(false);
  });

  it("keeps an asset balance when its price is unavailable", () => {
    const result = calculatePortfolio([holding(eurc, 20n * 10n ** 6n)], null);

    expect(result.totalUsd).toBe("0.00");
    expect(result.holdings[0].rawBalance).toBe(20n * 10n ** 6n);
    expect(result.holdings[0].valueUsd).toBeNull();
    expect(result.hasUnpricedAssets).toBe(true);
  });

  it("values newly supported assets using provider USD prices", () => {
    const cirbtc: Asset = {
      id: "cirbtc",
      name: "Circle Wrapped Bitcoin",
      symbol: "cirBTC",
      address: "0xf0c4a4ce82a5746abaad9425360ab04fbba432bf",
      decimals: 8,
      expectedDecimals: 8,
      balanceType: "erc20",
      referencePrice: "unpriced",
    };
    const result = calculatePortfolio(
      [holding(cirbtc, 2n * 10n ** 8n)],
      null,
      { cirbtc: "45000.000000000000" },
    );

    expect(result.holdings[0].priceUsd).toBe("45000.000000000000");
    expect(result.holdings[0].valueUsd).toBe("90000.00000000");
    expect(result.totalUsd).toBe("90000.00");
    expect(result.hasUnpricedAssets).toBe(false);
  });

  it("does not assign a price when no provider price is available", () => {
    const usyc: Asset = {
      id: "usyc",
      name: "US Yield Coin",
      symbol: "USYC",
      address: "0xe9185f0c5f296ed1797aae4238d26ccabeadb86c",
      decimals: 6,
      expectedDecimals: 6,
      balanceType: "erc20",
      referencePrice: "unpriced",
    };
    const result = calculatePortfolio([holding(usyc, 10n ** 6n)], null, {});

    expect(result.holdings[0].priceUsd).toBeNull();
    expect(result.holdings[0].valueUsd).toBeNull();
    expect(result.hasUnpricedAssets).toBe(true);
  });

  it("does not divide by zero for an empty portfolio", () => {
    const result = calculatePortfolio([], null);
    expect(result.totalUsd).toBe("0.00");
    expect(result.holdings).toEqual([]);
  });
});
