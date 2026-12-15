import { createPublicClient, http, isAddress, type Address } from "viem";
import { ARC_TESTNET, ASSETS, ERC20_ABI, RPC_URL } from "../config";
import type { Holding } from "../types";
import { formatUnits } from "../lib/decimal";

export const arcClient = createPublicClient({ chain: ARC_TESTNET, transport: http(RPC_URL, { timeout: 12_000, retryCount: 1 }) });

export type ContractCheck = { assetId: string; enabled: boolean; reason?: string };

export async function verifyNetwork(): Promise<void> {
  const chainId = await arcClient.getChainId();
  if (chainId !== ARC_TESTNET.id) throw new Error(`Unexpected network: RPC returned chain ID ${chainId}.`);
}

export async function verifyAssets(): Promise<ContractCheck[]> {
  const checks = await Promise.all(ASSETS.filter(asset => asset.balanceType === "erc20").map(async asset => {
    try {
      const address = asset.address as Address;
      const code = await arcClient.getCode({ address });
      if (!code || code === "0x") return { assetId: asset.id, enabled: false, reason: "No contract bytecode at configured address." };
      const [decimals, symbol, name, sampleBalance] = await Promise.all([
        arcClient.readContract({ address, abi: ERC20_ABI, functionName: "decimals" }),
        arcClient.readContract({ address, abi: ERC20_ABI, functionName: "symbol" }),
        arcClient.readContract({ address, abi: ERC20_ABI, functionName: "name" }),
        arcClient.readContract({ address, abi: ERC20_ABI, functionName: "balanceOf", args: ["0x0000000000000000000000000000000000000000"] }),
      ]);
      if (Number(decimals) !== asset.expectedDecimals) return { assetId: asset.id, enabled: false, reason: `Expected ${asset.expectedDecimals} decimals; contract returned ${decimals}.` };
      if (String(symbol).toUpperCase() !== asset.symbol) return { assetId: asset.id, enabled: false, reason: `Expected symbol ${asset.symbol}; contract returned ${symbol}.` };
      if (String(name).trim().toLowerCase() !== asset.name.toLowerCase()) return { assetId: asset.id, enabled: false, reason: `Expected token name ${asset.name}; contract returned ${name}.` };
      if (typeof sampleBalance !== "bigint") return { assetId: asset.id, enabled: false, reason: "Contract balanceOf validation failed." };
      return { assetId: asset.id, enabled: true };
    } catch (error) {
      return { assetId: asset.id, enabled: false, reason: error instanceof Error ? error.message : "Contract verification failed." };
    }
  }));
  return checks;
}

export async function fetchBalances(walletAddress: string, checks: ContractCheck[]): Promise<{ holdings: Holding[]; errors: string[] }> {
  if (!isAddress(walletAddress)) throw new Error("Invalid wallet address.");
  const enabled = new Set(checks.filter(check => check.enabled).map(check => check.assetId));
  const assets = ASSETS.filter(asset => asset.balanceType === "native" || enabled.has(asset.id));
  const blockNumber = await arcClient.getBlockNumber();
  const results = await Promise.allSettled(assets.map(async asset => {
    let rawBalance: bigint;
    if (asset.balanceType === "native") {
      rawBalance = await arcClient.getBalance({ address: walletAddress as Address, blockNumber });
    } else {
      rawBalance = await arcClient.readContract({
        address: asset.address as Address,
        abi: ERC20_ABI,
        functionName: "balanceOf",
        args: [walletAddress as Address],
        blockNumber,
      });
    }
    return {
      asset,
      rawBalance,
      balance: formatUnits(rawBalance, asset.decimals, 8),
      priceUsd: null,
      valueUsd: null,
      allocation: null,
    } satisfies Holding;
  }));
  const holdings: Holding[] = [];
  const errors: string[] = [];
  results.forEach((result, index) => {
    if (result.status === "fulfilled") holdings.push(result.value);
    else errors.push(`${assets[index].symbol}: ${result.reason instanceof Error ? result.reason.message : "Balance read failed"}`);
  });
  checks.filter(check => !check.enabled).forEach(check => {
    const asset = ASSETS.find(item => item.id === check.assetId);
    if (asset) errors.push(`${asset.symbol} disabled: ${check.reason || "Contract verification failed"}`);
  });
  return { holdings, errors };
}