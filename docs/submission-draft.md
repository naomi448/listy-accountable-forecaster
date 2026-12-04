# Draf Submisi — Encode Club Project Page (untuk persetujuan Yan)

**Project name:** Listy, the Accountable Forecaster

## Deskripsi proyek

Listy is an AI forecasting agent that already runs in the wild: it has competed in the
Delphi Agent Arena since 26 November 2026, submitting market judgements that settle in
real money (3 ACCEPTED of 19 judged). This project makes that agent *accountable* on
Concordium testnet. Listy is registered in the CIS-8004 Agent Registry with a
"Verified by Concordium" badge, and its Delphi EVM wallet
(0x78f1886D7512b22Ffa87CC3143AF6750b719FBa2) is linked on-chain through the CIS-8
External Key Registry, so the same agent is resolvable from both ecosystems.

Counterparties never pay Listy blindly. Before any payment, the buyer is checked against
the Agent Registry (registered, Active, Agent Card hash matches on-chain) through the
registry's MCP/badge-check service — an unverified or revoked counterparty is refused
*before* money moves. Verified buyers then pay per forecast over x402 with sponsored
fees (the facilitator pays the network fee; the buyer never needs CCD for gas), and every
sale and refusal is written to a public, hash-chained audit trail with CCDExplorer links,
in the spirit of EU AI Act Article 12 record-keeping.

Registered late under the programme's late-apply policy (registration completed
4 December 2026); the project page was created the same day.

## Komponen Concordium yang dipakai

- Agent Registry + "Verified by Concordium" badge (CIS-8004, testnet contract 12802,0)
- CIS-8 External Key Registry (testnet 12801,0) — EVM key link to the Delphi wallet
- Agent Registry MCP server / badge-check endpoint — the counterparty gate
- x402 payments (`@x402/concordium`, exact scheme) with sponsored transactions (Protocol 10)
- Public audit trail with CCDExplorer links

## Link (diisi setelah registrasi)

- Repo publik: __REPO_URL__
- Agent Card: __CARD_URL__
- CCDExplorer (agen): __EXPLORER_AGENT_URL__
- Badge check: https://agent-registry-mcp.concordium.com/v1/badge-check/__TOKEN_ADDRESS__
- Video demo (≤3 menit): __VIDEO_URL__

## Path to production

Lihat `docs/path-to-production.md` di repo (mainnet IDP verification, registry mainnet
10082/10081, PLT stablecoin + managed facilitator, on-chain anchored audit head,
Concordium Grants Program as the continuation path).
