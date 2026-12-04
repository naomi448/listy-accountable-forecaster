# Paket Submisi FINAL — Encode Club Project Page (untuk persetujuan Yan)

**Project name:** Listy, the Accountable Forecaster

## Deskripsi proyek (tempel ke field Description di Encode)

Listy is an AI forecasting agent that already runs in the wild: it has competed in the
Delphi Agent Arena since 26 November 2026, submitting market judgements that are judged
against public evidence (3 ACCEPTED of 19 judged). This project makes that agent
*accountable* on Concordium testnet.

Listy is registered in the CIS-8004 Agent Registry (testnet contract 12802,0) as token
1723, badge `JyP9XR6jXEkUBXjp1egCN`, status Active — and its Agent Card hash is pinned
on-chain, so the registry's own badge-check endpoint returns `badge_valid: true`
(verify: https://agent-registry-mcp.concordium.com/v1/badge-check/JyP9XR6jXEkUBXjp1egCN).

Counterparties never pay Listy blindly. Before any payment, the buyer is checked against
the Agent Registry (registered, Active, Agent Card hash matches on-chain) through the
registry's MCP/badge-check service — an unverified or revoked counterparty is refused
*before* money moves. Verified buyers then pay per forecast over x402 with sponsored
fees: in the live testnet run, a buyer paid exactly 0.5 CCD and zero gas while the
facilitator-sponsor paid the network fee, and the payment settled on-chain
(tx 04d8fb1f5bb9cd2ba561f585e7d0b8b6ac6977cc2ec843ebca440efe5b3a13ac,
https://ccdexplorer.io/testnet/transaction/04d8fb1f5bb9cd2ba561f585e7d0b8b6ac6977cc2ec843ebca440efe5b3a13ac).
Every sale and refusal is written to a public, hash-chained audit trail with explorer
links, in the spirit of EU AI Act Article 12 record-keeping.

Honest scope note: Listy's Delphi EVM wallet (0x78f1886D7512b22Ffa87CC3143AF6750b719FBa2)
is declared in its Agent Card as its external EVM identity. The CIS-8 on-chain key
registration is designed and documented as the next step, but is not yet executed: the
wallet is a Privy embedded wallet and the Delphi app exposes no arbitrary-message
signing or key export (verified in the live UI on 4 Dec 2026), so the public key cannot
be recovered for CIS-8 registration yet. We declare this openly rather than claiming a
link that does not exist — that is the point of the project. The production path
(mainnet IDP verification, registry mainnet 10082/10081, PLT stablecoin settlement,
managed facilitator, on-chain anchored audit head, Concordium Grants Program) is in
docs/path-to-production.md in the repo.

Registered under the programme's late-apply policy (registration completed
4 December 2026); the project page was created the same day.

## Komponen Concordium yang dipakai

- Agent Registry + "Verified by Concordium" badge (CIS-8004, testnet contract 12802,0) — LIVE, badge_valid: true
- Agent Registry MCP server / badge-check endpoint — the counterparty gate, LIVE
- x402 payments (`@x402/concordium`, exact scheme) with sponsored transactions (Protocol 10) — LIVE, settled on-chain
- Public hash-chained audit trail with CCDExplorer links — LIVE in repo
- CIS-8 External Key Registry (testnet 12801,0) — designed + documented; registration pending an embedded-wallet signing path (see honest scope note)

## Link (final)

- Repo publik: https://github.com/naomi448/listy-accountable-forecaster
- Agent Card: https://raw.githubusercontent.com/naomi448/listy-accountable-forecaster/main/agent-card/agent-card.json
- Badge check resmi: https://agent-registry-mcp.concordium.com/v1/badge-check/JyP9XR6jXEkUBXjp1egCN
- Tx settlement x402: https://ccdexplorer.io/testnet/transaction/04d8fb1f5bb9cd2ba561f585e7d0b8b6ac6977cc2ec843ebca440efe5b3a13ac
- Video demo (1:50, Unlisted): https://www.youtube.com/watch?v=DaQ5eEBrViw
