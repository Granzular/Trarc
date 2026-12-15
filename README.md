# Trarc

A read-only portfolio tracker for public EVM wallet addresses on Arc Testnet.

## Features
- Add, label, switch and remove tracked wallet addresses.
- Read native USDC and configured ERC-20 balances from Arc Testnet.
- Validate configured token contracts before enabling them.
- Calculate indicative USD values and asset allocation.
- Refresh balances every 15 seconds.
- Persist wallet addresses locally in the browser.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Development
```sh
npm install
npm run dev
```

## Validation
```sh
npm run verify:arc
npm test
npm run build
```

## Network
- Arc Testnet, chain ID 5042002
- RPC: https://rpc.testnet.arc.io
- Explorer: https://explorer.testnet.arc.io

## Configured Arc Testnet assets

The live RPC verification command checks chain ID, contract bytecode, token symbol, decimals, token-name metadata and `balanceOf` behavior. Contract checks and wallet balance reads are throttled and retry transient RPC rate limits. ERC-20 assets are disabled at runtime if contract verification fails.

| Asset | Balance source | Contract | Decimals | Valuation |
|---|---|---|---:|---|
| USDC | Native balance | Native | 18 | $1 reference |
| EURC | ERC-20 | `0x89b50855aa3be2f677cd6303cec089b5f319d72a` | 6 | EUR/USD reference |
| USDT | ERC-20 | `0x175cdb1d338945f0d851a741ccf787d343e57952` | 18 | $1 reference |
| WUSDC | ERC-20 | `0x911b4000d3422f482f4062a913885f7b035382df` | 18 | $1 reference |
| USYC | ERC-20 | `0xe9185f0c5f296ed1797aae4238d26ccabeadb86c` | 6 | Unpriced; no verified CoinPaprika listing ID |
| cirBTC | ERC-20 | `0xf0c4a4ce82a5746abaad9425360ab04fbba432bf` | 8 | CoinPaprika market price |
| AUDF | ERC-20 | `0xd2a530170d71a9cfe1651fb468e2b98f7ed7456b` | 6 | CoinPaprika market price |
| MXNB | ERC-20 | `0x836f73fbc370a9329ba4957e47912dfdba6ba461` | 6 | CoinPaprika market price |
| QCAD | ERC-20 | `0x23d7cffd0876f3abb6b074287ba2aeefbc83825d` | 6 | CoinPaprika market price |
| GBPA | ERC-20 | `0xa42e82b5d25e84d107cd8549ca432ef489cbad32` | 6 | Unpriced; no verified CoinPaprika listing ID |

The added assets are sourced from issuer documentation and Arc Testnet contract/transfer records. The live RPC verification command independently checks every configured ERC-20 against chain ID 5042002. Asset presence does not imply redemption eligibility, liquidity, or a reliable market price.

## Pricing
USDC, USDT and WUSDC retain their existing $1 reference price. EURC retains the EUR/USD reference rate from Frankfurter. CoinPaprika supplies USD market prices, 24-hour changes and available logos for cirBTC, AUDF, MXNB and QCAD using explicit CoinPaprika IDs. USYC and GBPA are resolved through CoinPaprika search using exact asset-name and symbol matches; ambiguous or missing matches remain unpriced. Resolved ticker IDs are checked against the returned ID, and logos are accepted only when provider metadata matches the configured identity. CoinPaprika responses are cached for ten minutes. Missing prices are never replaced with zero or an assumed peg.

## Scope
No wallet authorization, signing, transfers, backend, database, NFTs, DeFi, transaction history or multi-chain support.

## UI conventions
- Do not use native browser dialogs such as `alert()`, `confirm()`, or `prompt()` for user-facing interactions. Use accessible, styled in-app dialogs or modals instead, unless explicitly requested otherwise.
