import type { Chain } from "viem";
import { defineChain } from "viem";
import type { Asset } from "./types";

export const ARC_TESTNET: Chain = defineChain({
  id: 5042002,
  name: "Arc Testnet",
  nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 18 },
  rpcUrls: { default: { http: ["https://rpc.testnet.arc.io"] } },
  blockExplorers: { default: { name: "Arc Explorer", url: "https://explorer.testnet.arc.io" } },
  testnet: true,
});

export const RPC_URL = "https://rpc.testnet.arc.io";
export const EXPLORER_URL = "https://explorer.testnet.arc.io";

export const ASSETS: Asset[] = [
  {
    id: "usdc-native",
    name: "USD Coin",
    symbol: "USDC",
    address: null,
    decimals: 18,
    expectedDecimals: 18,
    balanceType: "native",
    referencePrice: "usd-one",
  },
  {
    id: "eurc",
    name: "Euro Coin",
    symbol: "EURC",
    address: "0x89b50855aa3be2f677cd6303cec089b5f319d72a",
    decimals: 6,
    expectedDecimals: 6,
    balanceType: "erc20",
    referencePrice: "eur-usd",
  },
  {
    id: "usdt",
    name: "Tether USD",
    symbol: "USDT",
    address: "0x175cdb1d338945f0d851a741ccf787d343e57952",
    decimals: 18,
    expectedDecimals: 18,
    balanceType: "erc20",
    referencePrice: "usd-one",
  },
  {
    id: "wusdc",
    name: "Wrapped USDC",
    symbol: "WUSDC",
    address: "0x911b4000d3422f482f4062a913885f7b035382df",
    decimals: 18,
    expectedDecimals: 18,
    balanceType: "erc20",
    referencePrice: "usd-one",
  },
];

export const ERC20_ABI = [
  { type: "function", name: "balanceOf", stateMutability: "view", inputs: [{ name: "account", type: "address" }], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "decimals", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint8" }] },
  { type: "function", name: "symbol", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "string" }] },
  { type: "function", name: "name", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "string" }] },
] as const;