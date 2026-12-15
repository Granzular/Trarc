export type Wallet = {
  id: string;
  address: `0x${string}`;
  label: string;
  createdAt: number;
};

export type Asset = {
  id: string;
  name: string;
  symbol: string;
  address: `0x${string}` | null;
  decimals: number;
  balanceType: "native" | "erc20";
  referencePrice: "usd-one" | "eur-usd" | "unpriced";
  expectedDecimals: number;
};

export type Holding = {
  asset: Asset;
  rawBalance: bigint;
  balance: string;
  priceUsd: string | null;
  valueUsd: string | null;
  allocation: number | null;
  error?: string;
};

export type Portfolio = {
  holdings: Holding[];
  totalUsd: string;
  pricedValueUsd: string;
  hasUnpricedAssets: boolean;
  hasIncompleteData: boolean;
  errors: string[];
  updatedAt: number;
};
