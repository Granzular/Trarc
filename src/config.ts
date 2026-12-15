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
  {
    id: "usyc",
    name: "US Yield Coin",
    symbol: "USYC",
    address: "0xe9185f0c5f296ed1797aae4238d26ccabeadb86c",
    decimals: 6,
    expectedDecimals: 6,
    balanceType: "erc20",
    referencePrice: "unpriced",
  },
  {
    id: "cirbtc",
    name: "Circle Wrapped Bitcoin",
    symbol: "cirBTC",
    address: "0xf0c4a4ce82a5746abaad9425360ab04fbba432bf",
    decimals: 8,
    expectedDecimals: 8,
    balanceType: "erc20",
    referencePrice: "unpriced",
  },
  {
    id: "audf",
    name: "Forte AUD",
    symbol: "AUDF",
    address: "0xd2a530170d71a9cfe1651fb468e2b98f7ed7456b",
    decimals: 6,
    expectedDecimals: 6,
    balanceType: "erc20",
    referencePrice: "unpriced",
  },
  {
    id: "mxnb",
    name: "Mexican Peso",
    symbol: "MXNB",
    address: "0x836f73fbc370a9329ba4957e47912dfdba6ba461",
    decimals: 6,
    expectedDecimals: 6,
    balanceType: "erc20",
    referencePrice: "unpriced",
  },
  {
    id: "qcad",
    name: "QCAD",
    symbol: "QCAD",
    address: "0x23d7cffd0876f3abb6b074287ba2aeefbc83825d",
    decimals: 6,
    expectedDecimals: 6,
    balanceType: "erc20",
    referencePrice: "unpriced",
  },
  {
    id: "gbpa",
    name: "Agant GBP",
    symbol: "GBPA",
    address: "0xa42e82b5d25e84d107cd8549ca432ef489cbad32",
    decimals: 6,
    expectedDecimals: 6,
    balanceType: "erc20",
    referencePrice: "unpriced",
  },
];

export const ERC20_ABI = [
  { type: "function", name: "balanceOf", stateMutability: "view", inputs: [{ name: "account", type: "address" }], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "decimals", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint8" }] },
  { type: "function", name: "symbol", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "string" }] },
  { type: "function", name: "name", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "string" }] },
] as const;
