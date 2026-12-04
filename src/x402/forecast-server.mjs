// x402 pay-per-forecast endpoint for Listy (Concordium testnet).
//
// Flow (the demo's core loop):
//   1. Buyer agent calls GET /forecast with header `x-agent-badge: <badge>`.
//   2. Badge gate: checkBadge() must admit the buyer, otherwise 401/403 —
//      payment is never even requested from an unverified counterparty.
//   3. Payment gate: without a PAYMENT-SIGNATURE header the server answers
//      HTTP 402 with x402 payment requirements (scheme "exact", Concordium
//      testnet, asset CCD by default — see config note below).
//   4. With a payment payload, the facilitator verifies + settles
//      (@x402/concordium exact scheme; the facilitator is the sponsor, so the
//      buyer never needs CCD for gas). On success the forecast is served and
//      the sale is written to the audit trail.
//
// ASSET DECISION (Hari 1 spike, 4 Dec 2026 — see docs/spike-day1.md):
//   No public Concordium *testnet* x402 facilitator endpoint was found, and
//   testnet PLT availability (EURQ announced on testnet Oct 2026; USDR has a
//   testnet deployment in the r402 reference code) cannot be drawn from a
//   faucet. Two independent hackathon entries (Warrant, MainsMarker) settle
//   testnet x402 in CCD. Therefore: default asset = CCD (µCCD), with the
//   facilitator run locally from @x402/concordium's facilitator role, and
//   the asset is config-switchable to a PLT symbol for mainnet.

import express from "express";
import { checkBadge, TESTNET } from "../badge-gate/badge-gate.mjs";
import { AuditTrail } from "../audit/audit-trail.mjs";

export const PRICE_MICRO_CCD = process.env.FORECAST_PRICE_MICRO_CCD ?? "500000"; // 0.5 CCD
export const PAY_TO = process.env.LISTY_PAY_TO ?? "__OWNER_ACCOUNT__"; // Yan testnet account
export const NETWORK = TESTNET.chain; // ccd:4221332d34e1694168c2a0c0b3fd0f27
export const ASSET = process.env.FORECAST_ASSET ?? "CCD"; // "CCD" | PLT symbol e.g. "EURQ"

export function paymentRequirements() {
  return {
    scheme: "exact",
    network: NETWORK,
    amount: PRICE_MICRO_CCD,
    // @x402/concordium convention (verified in the package source, Day 3):
    // native CCD is signalled by asset "CCD"; a PLT is signalled by its bare
    // token id (e.g. "EURR"). A CAIP-19 string is misread as a PLT id.
    asset: ASSET === "CCD" ? "CCD" : ASSET,
    payTo: PAY_TO,
    maxTimeoutSeconds: 300,
    extra: { feePayer: process.env.FACILITATOR_ACCOUNT ?? "__FACILITATOR_ACCOUNT__", sponsored: true },
  };
}

// A real Delphi judgement shape (values come from Listy's live agent at runtime).
export function sampleForecast() {
  return {
    agent: "listy",
    market: "example: Japan GDP prelim — will the print beat consensus?",
    direction: "YES",
    confidence: 0.62,
    evidence_summary:
      "Placeholder shape only. In the live demo this is filled from the Delphi agent's judged-submission record (3 ACCEPTED of 19 judged since 26 Nov 2026).",
    generated_at: new Date().toISOString(),
  };
}

export function createApp({ auditPath = "audit-trail.jsonl", verifyPayment } = {}) {
  const app = express();
  const audit = new AuditTrail(auditPath);
  app.use(express.json());

  app.get("/healthz", (_req, res) => res.json({ ok: true, network: NETWORK, asset: ASSET }));

  app.get("/forecast", async (req, res) => {
    const badge = req.headers["x-agent-badge"];
    const verdict = await checkBadge(badge);
    if (!verdict.admitted) {
      audit.append({
        type: "forecast_refused",
        actor_badge: badge ?? null,
        detail: { reason: verdict.reason },
      });
      return res
        .status(badge ? 403 : 401)
        .json({ error: "counterparty_not_verified", reason: verdict.reason });
    }

    const payment = req.headers["payment-signature"];
    if (!payment) {
      return res.status(402).json({ x402Version: 2, accepts: [paymentRequirements()] });
    }

    // Facilitator verify+settle is injected so unit tests never touch the chain.
    // Production wiring: @x402/concordium exact facilitator (see docs/spike-day1.md).
    const settled = verifyPayment
      ? await verifyPayment(payment, paymentRequirements())
      : { ok: false, reason: "facilitator_not_configured" };
    if (!settled.ok) return res.status(402).json({ error: "payment_not_settled", ...settled });

    const forecast = sampleForecast();
    const rec = audit.append({
      type: "forecast_sold",
      actor_badge: badge,
      detail: { amount: PRICE_MICRO_CCD, asset: ASSET, tx: settled.tx ?? null },
      explorer_links: settled.tx
        ? [`https://ccdexplorer.io/testnet/transaction/${settled.tx}`]
        : [],
    });
    return res.json({ forecast, audit_seq: rec.seq, audit_hash: rec.record_hash });
  });

  app.get("/audit", (_req, res) => res.json({ verify: audit.verify(), records: audit.records }));
  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = process.env.PORT ?? 4022;
  createApp().listen(port, () => console.log(`listy forecast service on :${port} (${NETWORK})`));
}
