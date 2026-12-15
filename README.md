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
npm test
npm run build
```

## Network
- Arc Testnet, chain ID 5042002
- RPC: https://rpc.testnet.arc.io
- Explorer: https://explorer.testnet.arc.io

## Pricing
USDC, USDT and WUSDC use the configured $1 reference price. EURC is valued using the EUR/USD reference rate from Frankfurter (ECB reference data). Balances are read directly from Arc Testnet; pricing is a separate reference-data service.

## Scope
No wallet authorization, signing, transfers, backend, database, NFTs, DeFi, transaction history or multi-chain support.
