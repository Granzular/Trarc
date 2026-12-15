import { createPublicClient, http, isAddress, type Address } from "viem";
import { ARC_TESTNET, ASSETS, ERC20_ABI, RPC_URL } from "../config";
import type { Holding } from "../types";
import { formatUnits } from "../lib/decimal";

export const arcClient = createPublicClient({ chain: ARC_TESTNET, transport: http(RPC_URL, { timeout: 12_000, retryCount: 0 }) });

export type ContractCheck = { assetId: string; enabled: boolean; reason?: string };

export async function verifyNetwork(): Promise<void> {
  const chainId = await arcClient.getChainId();
  if (chainId !== ARC_TESTNET.id) throw new Error(`Unexpected network: RPC returned chain ID ${chainId}.`);
}

function wait(ms: number): Promise<void> {
  return new Promise(resolve => window.setTimeout(resolve, ms));
}

async function withRpcRetry<T>(operation: () => Promise<T>): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      const message = error instanceof Error ? error.message : String(error);
      const rateLimited = /429|rate limit|too many requests|request exceeds defined limit/i.test(message);
      if (!rateLimited || attempt === 3) throw error;
      await wait(750 * (2 ** attempt));
    }
  }
  throw lastError;
}

export async function verifyAssets(): Promise<ContractCheck[]> {
  const checks: ContractCheck[] = [];
  for (const asset of ASSETS.filter(item => item.balanceType === "erc20")) {
    try {
      const address = asset.address as Address;
      const code = await withRpcRetry(() => arcClient.getCode({ address }));
      if (!code || code === "0x") {
        checks.push({ assetId: asset.id, enabled: false, reason: "No contract bytecode at configured address." });
        continue;
      }
      const decimals = await withRpcRetry(() => arcClient.readContract({ address, abi: ERC20_ABI, functionName: "decimals" }));
      const symbol = await withRpcRetry(() => arcClient.readContract({ address, abi: ERC20_ABI, functionName: "symbol" }));
      const name = await withRpcRetry(() => arcClient.readContract({ address, abi: ERC20_ABI, functionName: "name" }));
      const sampleBalance = await withRpcRetry(() => arcClient.readContract({
        address, abi: ERC20_ABI, functionName: "balanceOf",
        args: ["0x0000000000000000000000000000000000000000"],
      }));
      if (Number(decimals) !== asset.expectedDecimals) {
        checks.push({ assetId: asset.id, enabled: false, reason: `Expected ${asset.expectedDecimals} decimals; contract returned ${decimals}.` });
      } else if (String(symbol).toUpperCase() !== asset.symbol.toUpperCase()) {
        checks.push({ assetId: asset.id, enabled: false, reason: `Expected symbol ${asset.symbol}; contract returned ${symbol}.` });
      } else if (!String(name).trim()) {
        checks.push({ assetId: asset.id, enabled: false, reason: "Contract returned empty token name metadata." });
      } else if (typeof sampleBalance !== "bigint") {
        checks.push({ assetId: asset.id, enabled: false, reason: "Contract balanceOf validation failed." });
      } else {
        checks.push({ assetId: asset.id, enabled: true });
      }
    } catch (error) {
      checks.push({ assetId: asset.id, enabled: false, reason: error instanceof Error ? error.message : "Contract verification failed." });
    }
    // Keep requests below the public RPC burst limit.
    await wait(250);
  }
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
        address: asset.address as Address, abi: ERC20_ABI, functionName: "balanceOf",
        args: [walletAddress as Address], blockNumber,
      });
    }
    return { asset, rawBalance, balance: formatUnits(rawBalance, asset.decimals, 8), priceUsd: null, valueUsd: null, allocation: null } satisfies Holding;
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
