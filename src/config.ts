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
    address: "0x89B50855Aa3bE2F677cD6303Cec089B5F319D72a",
    decimals: 6,
    expectedDecimals: 6,
    balanceType: "erc20",
    referencePrice: "eur-usd",
  },
  {
    id: "usdt",
    name: "Tether USD",
    symbol: "USDT",
    address: "0x175CdB1D338945f0D851A741ccF787D343E57952",
    decimals: 18,
    expectedDecimals: 18,
    balanceType: "erc20",
    referencePrice: "usd-one",
  },
  {
    id: "wusdc",
    name: "Wrapped USDC",
    symbol: "WUSDC",
    address: "0x911b4000D3422F482F4062a913885f7b035382Df",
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