import { getAddress, isAddress } from "viem";
import type { Wallet } from "../types";

const STORAGE_KEY = "trarc.wallets.v1";
const ACTIVE_KEY = "trarc.active-wallet.v1";

export function loadWallets(): Wallet[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is Wallet =>
      !!item && typeof item === "object" &&
      typeof item.id === "string" && typeof item.address === "string" &&
      isAddress(item.address) && typeof item.label === "string" &&
      typeof item.createdAt === "number",
    ).map(item => ({ ...item, address: getAddress(item.address) }));
  } catch {
    return [];
  }
}

export function saveWallets(wallets: Wallet[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(wallets));
}

export function loadActiveWalletId(): string | null {
  try { return localStorage.getItem(ACTIVE_KEY); } catch { return null; }
}

export function saveActiveWalletId(id: string | null): void {
  if (id) localStorage.setItem(ACTIVE_KEY, id);
  else localStorage.removeItem(ACTIVE_KEY);
}

export function normalizeAddress(address: string): string {
  return address.toLowerCase();
}

export function createWallet(address: string, label?: string): Wallet {
  const normalized = getAddress(address.trim());
  return {
    id: normalizeAddress(normalized),
    address: normalized,
    label: label?.trim() || `${normalized.slice(0, 6)}…${normalized.slice(-4)}`,
    createdAt: Date.now(),
  };
}