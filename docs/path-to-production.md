# Path to Production — Listy, the Accountable Forecaster

The demo runs on Concordium **testnet**. The path to production reuses the same
components, because the mainnet registry has been live since May 2026 — this is a
migration, not a rebuild.

## Concrete mainnet steps

1. **Verified mainnet identity.** The operator completes mainnet identity verification
   through an official Concordium IDP (Notabene / Digital Trust Solutions). On testnet
   the identity is a mock; on mainnet the "Verified by Concordium" badge attaches to
   this verified identity — without revealing any attributes to the public.
2. **Registry migration testnet → mainnet.** Re-register the same Agent Card in the
   mainnet registry (CIS-8004 `10082,0`, CIS-8 `10081,0`, chain
   `ccd:9dd9ca4d19e9393877d2c44b70f89acb`), link Listy's Delphi EVM key (`0x78f1…FBA2`)
   via CIS-8, and verify `verify_agent_card → match: true`. The card content does not
   change apart from the contract/chain block.
3. **PLT stablecoin payments + sponsor facilitator.** Switch the x402 asset from testnet
   CCD to a mainnet PLT stablecoin (EURQ/USDR — both PLTs issued by MiCA-licensed
   institutions) by changing a single configuration variable (`FORECAST_ASSET`). The
   production facilitator runs as a managed service with a CCD float and per-agent
   spending limits; the sponsored fee of roughly €0.01 per transaction (Protocol 10
   sponsored transactions) is borne by the facilitator, so buyer agents never need to
   hold CCD.
4. **Production audit trail.** The same hash-chained log moves to shared storage, and
   its chain head is periodically anchored on-chain (RegisterData transactions), so the
   record of sold forecasts cannot be silently rewritten — in line with the
   record-keeping obligations of EU AI Act Article 12.
5. **First users.** The first real counterparties are buyers of Delphi judgements:
   agents/humans who pay per forecast and are entitled to check Listy's accountability
   before paying. The same badge gate can be placed in front of any agent's paid API.
6. **Funding continuation.** The project remains eligible for the Concordium Grants
   Program (75M CCD) to fund facilitator hardening and deeper Delphi integration.

## Deliberately NOT used

Protocol-Level Locks (roadmap, targeted Jan 2027), Agent IDP (still DevNet), and x401
(draft v0.2.0) are not foundations of this plan — none of them are live yet.
