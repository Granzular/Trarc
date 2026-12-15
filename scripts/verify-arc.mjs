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
  transport: http("https://rpc.testnet.arc.io", { timeout: 15_000, retryCount: 0 }),
});
const abi = [
  { type: "function", name: "balanceOf", stateMutability: "view", inputs: [{ name: "account", type: "address" }], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "decimals", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint8" }] },
  { type: "function", name: "symbol", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "string" }] },
  { type: "function", name: "name", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "string" }] },
];
const zeroAddress = "0x0000000000000000000000000000000000000000";
const assets = [
  { symbol: "EURC", address: "0x89b50855aa3be2f677cd6303cec089b5f319d72a", decimals: 6 },
  { symbol: "USDT", address: "0x175cdb1d338945f0d851a741ccf787d343e57952", decimals: 18 },
  { symbol: "WUSDC", address: "0x911b4000d3422f482f4062a913885f7b035382df", decimals: 18 },
  { symbol: "USYC", address: "0xe9185f0c5f296ed1797aae4238d26ccabeadb86c", decimals: 6 },
  { symbol: "cirBTC", address: "0xf0c4a4ce82a5746abaad9425360ab04fbba432bf", decimals: 8 },
  { symbol: "AUDF", address: "0xd2a530170d71a9cfe1651fb468e2b98f7ed7456b", decimals: 6 },
  { symbol: "MXNB", address: "0x836f73fbc370a9329ba4957e47912dfdba6ba461", decimals: 6 },
  { symbol: "QCAD", address: "0x23d7cffd0876f3abb6b074287ba2aeefbc83825d", decimals: 6 },
  { symbol: "GBPA", address: "0xa42e82b5d25e84d107cd8549ca432ef489cbad32", decimals: 6 },
];

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function withRetry(operation, label) {
  let lastError;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      const message = error instanceof Error ? error.message : String(error);
      if (!/429|rate limit|too many requests|request exceeds defined limit/i.test(message) || attempt === 3) throw error;
      const delay = 1000 * (2 ** attempt);
      console.warn(`RPC rate limited during ${label}; retrying in ${delay}ms.`);
      await sleep(delay);
    }
  }
  throw lastError;
}

const chainId = await withRetry(() => client.getChainId(), "chain ID");
console.log(`Arc RPC chain ID: ${chainId}`);
if (chainId !== 5042002) throw new Error(`Expected chain ID 5042002, received ${chainId}.`);

const nativeBalance = await withRetry(() => client.getBalance({ address: zeroAddress }), "native USDC");
console.log(`Native USDC RPC read: OK (zero address balance ${nativeBalance.toString()} base units)`);

let failed = false;
for (const asset of assets) {
  try {
    const code = await withRetry(() => client.getCode({ address: asset.address }), `${asset.symbol} bytecode`);
    if (!code || code === "0x") throw new Error("No contract bytecode at configured address.");
    const decimals = await withRetry(() => client.readContract({ address: asset.address, abi, functionName: "decimals" }), `${asset.symbol} decimals`);
    const symbol = await withRetry(() => client.readContract({ address: asset.address, abi, functionName: "symbol" }), `${asset.symbol} symbol`);
    const name = await withRetry(() => client.readContract({ address: asset.address, abi, functionName: "name" }), `${asset.symbol} name`);
    const sampleBalance = await withRetry(() => client.readContract({ address: asset.address, abi, functionName: "balanceOf", args: [zeroAddress] }), `${asset.symbol} balanceOf`);
    const problems = [];
    if (Number(decimals) !== asset.decimals) problems.push(`decimals expected ${asset.decimals}, got ${decimals}`);
    if (String(symbol).toUpperCase() !== asset.symbol.toUpperCase()) problems.push(`symbol expected ${asset.symbol}, got ${symbol}`);
    if (!String(name).trim()) problems.push("name metadata is empty");
    if (typeof sampleBalance !== "bigint") problems.push("balanceOf did not return uint256");
    if (problems.length) throw new Error(problems.join("; "));
    console.log(`PASS ${asset.symbol}: ${asset.address} | on-chain name ${name} | ${symbol} | ${decimals} decimals | balanceOf OK`);
  } catch (error) {
    failed = true;
    console.error(`FAIL ${asset.symbol}: ${error instanceof Error ? error.message : String(error)}`);
  }
  await sleep(500);
}
if (failed) process.exitCode = 1;
