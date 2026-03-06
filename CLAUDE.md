# @cowrieio/ethers-ots

Standalone ethers.js extension provider for Erigon's ots_ JSON-RPC namespace.
Published to npm as `@cowrieio/ethers-ots`. Peer-depends on `ethers ^6.0.0`.

## Commands

- `npm test` — run tests (jest with ts-jest ESM)
- `npm run build` — compile to dist/ (tsc)
- `npm version patch|minor|major` — bump version (auto-commits + tags)
- `npm publish` — publish to npm (runs build via prepublishOnly)
- `git push origin main --tags` — push after publish

## Source Layout

- `src/types.ts` — all owned types (OtsTransaction, OtsReceipt, etc.)
- `src/format.ts` — hex-to-native normalization for RPC responses
- `src/provider.ts` — OtsProvider class extending JsonRpcProvider
- `src/index.ts` — public API exports

## Key Decisions

- Owns all types — no ethers internal type dependencies
- Only uses ethers public API: JsonRpcProvider, Interface, dataSlice, FetchRequest
- formatTransaction/formatReceipt replace ethers internal format functions
- Values normalized to native JS types (number, bigint, string) — no hex in public API
