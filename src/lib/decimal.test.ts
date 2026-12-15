import { describe, expect, it } from "vitest";
import { formatUnits, formatUsdScaled, multiplyBalanceByPrice, parsePrice, usdDisplay } from "./decimal";

describe("decimal helpers", () => {
  it("formats token base units without floating point", () => {
    expect(formatUnits(1_234_567_890n, 6)).toBe("1234.56789");
    expect(formatUnits(1n, 18, 8)).toBe("0.000000000000000001");
  });

  it("parses and multiplies USD prices using integer arithmetic", () => {
    expect(parsePrice("1.25")).toBe(125_000_000n);
    expect(multiplyBalanceByPrice(1_500_000n, 6, "1.25")).toBe(187_500_000n);
    expect(formatUsdScaled(187_500_000n, 2)).toBe("1.88");
  });

  it("formats large USD values without floating-point precision loss", () => {
    expect(usdDisplay("9007199254740993.25")).toBe("$9,007,199,254,740,993.25");
  });

  it("handles zero and whole-unit balances", () => {
    expect(formatUnits(0n, 18)).toBe("0");
    expect(formatUnits(3_000_000_000_000_000_000n, 18)).toBe("3");
  });
});
