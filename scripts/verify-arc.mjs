import { createPublicClient, defineChain, http } from "viem";

const chain = defineChain({
  id: 5042002,
  name: "Arc Testnet",
  nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 18 },
  rpcUrls: { default: { http: ["https://rpc.testnet.arc.io"] } },
  testnet: true,
});
const client = createPublicClient({
  chain,
  transport: http("https://rpc.testnet.arc.io", { timeout: 15_000, retryCount: 1 }),
});
const abi = [
  { type: "function", name: "balanceOf", stateMutability: "view", inputs: [{ name: "account", type: "address" }], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "decimals", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint8" }] },
  { type: "function", name: "symbol", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "string" }] },
  { type: "function", name: "name", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "string" }] },
];
const zeroAddress = "0x0000000000000000000000000000000000000000";
const assets = [
  { symbol: "EURC", address: "0x89b50855aa3be2f677cd6303cec089b5f319d72a", decimals: 6, name: "Euro Coin" },
  { symbol: "USDT", address: "0x175cdb1d338945f0d851a741ccf787d343e57952", decimals: 18, name: "Tether USD" },
  { symbol: "WUSDC", address: "0x911b4000d3422f482f4062a913885f7b035382df", decimals: 18, name: "Wrapped USDC" },
];

const chainId = await client.getChainId();
console.log(`Arc RPC chain ID: ${chainId}`);
if (chainId !== 5042002) throw new Error(`Expected chain ID 5042002, received ${chainId}.`);

const nativeBalance = await client.getBalance({ address: zeroAddress });
console.log(`Native USDC RPC read: OK (zero address balance ${nativeBalance.toString()} base units)`);

let failed = false;
for (const asset of assets) {
  try {
    const code = await client.getCode({ address: asset.address });
    if (!code || code === "0x") throw new Error("No contract bytecode at configured address.");
    const [decimals, symbol, name, balance] = await Promise.all([
      client.readContract({ address: asset.address, abi, functionName: "decimals" }),
      client.readContract({ address: asset.address, abi, functionName: "symbol" }),
      client.readContract({ address: asset.address, abi, functionName: "name" }),
      client.readContract({ address: asset.address, abi, functionName: "balanceOf", args: [zeroAddress] }),
    ]);
    const problems = [];
    if (Number(decimals) !== asset.decimals) problems.push(`decimals expected ${asset.decimals}, got ${decimals}`);
    if (String(symbol).toUpperCase() !== asset.symbol) problems.push(`symbol expected ${asset.symbol}, got ${symbol}`);
    if (String(name).trim().toLowerCase() !== asset.name.toLowerCase()) problems.push(`name expected ${asset.name}, got ${name}`);
    if (typeof balance !== "bigint") problems.push("balanceOf did not return uint256");
    if (problems.length) throw new Error(problems.join("; "));
    console.log(`PASS ${asset.symbol}: ${asset.address} | ${name} | ${symbol} | ${decimals} decimals | balanceOf OK`);
  } catch (error) {
    failed = true;
    console.error(`FAIL ${asset.symbol}: ${error instanceof Error ? error.message : String(error)}`);
  }
}
if (failed) process.exitCode = 1;
