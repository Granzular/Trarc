const PRICE_SCALE = 100_000_000n;

export function formatUnits(raw: bigint, decimals: number, maxFraction = 6): string {
  const negative = raw < 0n;
  const value = negative ? -raw : raw;
  const base = 10n ** BigInt(decimals);
  const whole = value / base;
  const fraction = value % base;
  if (maxFraction <= 0 || fraction === 0n) return `${negative ? "-" : ""}${whole}`;
  const fractionText = fraction.toString().padStart(decimals, "0").slice(0, maxFraction).replace(/0+$/, "");
  if (!fractionText && fraction > 0n && maxFraction > 0) return `${negative ? "-" : ""}<0.${"0".repeat(maxFraction - 1)}1`;
  return `${negative ? "-" : ""}${whole}${fractionText ? `.${fractionText}` : ""}`;
}

export function parsePrice(value: string): bigint {
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole || "0") * PRICE_SCALE + BigInt((fraction + "00000000").slice(0, 8));
}

export function multiplyBalanceByPrice(raw: bigint, decimals: number, price: string): bigint {
  return (raw * parsePrice(price)) / (10n ** BigInt(decimals));
}

export function formatUsdScaled(value: bigint, fractionDigits = 2): string {
  const negative = value < 0n;
  const absolute = negative ? -value : value;
  const divisor = PRICE_SCALE / (10n ** BigInt(fractionDigits));
  const rounded = (absolute + divisor / 2n) / divisor;
  const base = 10n ** BigInt(fractionDigits);
  const whole = rounded / base;
  const fraction = (rounded % base).toString().padStart(fractionDigits, "0");
  return `${negative ? "-" : ""}${whole}.${fraction}`;
}

export function scaledToNumber(value: bigint): number {
  return Number(value) / Number(PRICE_SCALE);
}

export function usdDisplay(value: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(Number(value));
}