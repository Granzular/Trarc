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

## Verified Arc Testnet assets

The live RPC verification command checks chain ID, contract bytecode, token symbol, decimals, token-name metadata and `balanceOf` behavior.

| Asset | Balance source | Contract | Decimals |
|---|---|---|---:|
| USDC | Native balance | Native | 18 |
| EURC | ERC-20 | `0x89b50855aa3be2f677cd6303cec089b5f319d72a` | 6 |
| USDT | ERC-20 | `0x175cdb1d338945f0d851a741ccf787d343e57952` | 18 |
| WUSDC | ERC-20 | `0x911b4000d3422f482f4062a913885f7b035382df` | 18 |

All three configured ERC-20 contracts passed live Arc Testnet RPC checks on 2026-12-15. Their on-chain names are respectively EURC, USDT and Wrapped USDC. The native USDC balance read and chain ID check also passed. Runtime verification repeats before enabling configured ERC-20 assets.

## Pricing
USDC, USDT and WUSDC use the configured $1 reference price. EURC is valued using the EUR/USD reference rate from Frankfurter (ECB reference data). Twenty-four-hour market movement indicators use CoinPaprika ticker data for USDC, EURC and USDT; WUSDC uses USDC as its underlying reference. Market data is cached locally for ten minutes and attributed in the dashboard footer. Balances are read directly from Arc Testnet; pricing is a separate reference-data service.

## Scope
No wallet authorization, signing, transfers, backend, database, NFTs, DeFi, transaction history or multi-chain support.


## UI conventions

- Do not use native browser dialogs such as `alert()`, `confirm()`, or `prompt()` for user-facing interactions. Use accessible, styled in-app dialogs or modals instead, unless explicitly requested otherwise.
