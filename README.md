# Listy, the Accountable Forecaster

A live AI forecasting agent, made accountable on **Concordium testnet**.

Listy (`listy`) already runs in the Delphi Agent Arena — live since 26 Nov 2026, with
3 ACCEPTED judgements of 19 judged, settling in real money from its Privy EVM wallet
`0x78f1886D7512b22Ffa87CC3143AF6750b719FBa2`. This project registers that same agent in
the Concordium Agent Registry so counterparties can verify — before paying it or trusting
its forecasts — that an accountable, identity-verified human stands behind it.

## What it does (one locked loop)

1. **Register** — Listy is minted as a CIS-8004 agent (testnet registry `12802,0`) with an
   A2A Agent Card whose SHA-256 is anchored on-chain; its EVM wallet is linked via the
   CIS-8 External Key Registry (testnet `12801,0`). Badge: **Verified by Concordium**.
2. **Gate** — a buyer must present a badge; `src/badge-gate` checks it against the Agent
   Registry MCP/badge-check service (registered + Active + card hash matches). Revoked or
   unknown agents are refused *before* payment is requested.
3. **Pay** — verified buyers pay per forecast over **x402** (`@x402/concordium`, exact
   scheme) with a **sponsored fee** — the facilitator pays gas, the buyer never holds CCD
   for fees. Testnet asset: CCD (see `docs/spike-day1.md, docs/registration-runbook.md` for why, and the PLT path).
4. **Record** — every sale and refusal lands in a public, hash-chained **audit trail**
   (`src/audit`) with CCDExplorer links — EU AI Act Art. 12 style record-keeping.

## Quick start (testnet only)

```bash
npm install
npm test                      # badge gate + audit chain unit tests
npm run build-card -- --owner <YAN_TESTNET_ACCOUNT> --card-url <PUBLIC_CARD_URL> --repo-url <THIS_REPO_URL>
npm run serve                 # forecast service on :4022
node src/counterparty/buyer.mjs <BADGE>   # demo counterparty (admit + refuse cases)
```

Registration itself is signed by the operator's own Concordium wallet: the MCP tools
`build_agent_card` / `build_register` / `build_cis8_register` produce sign-ready payloads;
nothing in this repo holds keys.

## Docs

- `docs/spike-day1.md, docs/registration-runbook.md` — verified testnet facts (contract indices, MCP/indexer, x402/PLT decision)
- `docs/path-to-production.md` — mainnet path (IDP, registry 10082/10081, PLT, facilitator)
- `docs/submission-draft.md` — Encode project page text
- `docs/video-script.md` — ≤3-minute demo script
- `docs/yan-steps.md` — operator-only steps (wallet, project page, signing, submit)

## Status

Day 1 (4 Dec 2026): spike complete, Agent Card drafted, gate + audit + x402 service
skeleton with passing tests. Registration waits on the operator's testnet account.
