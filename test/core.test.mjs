import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkBadge, TESTNET, MAINNET } from "../src/badge-gate/badge-gate.mjs";
import { AuditTrail } from "../src/audit/audit-trail.mjs";

const goodRecord = {
  badge_valid: true,
  on_chain: { status: "Active" },
  checks: { on_chain_agent_found: true, status_active: true, hash_matches_on_chain: true },
};
const jsonRes = (obj, status = 200) => ({ ok: status < 300, status, json: async () => obj });

test("testnet contracts confirmed: CIS-8004 12802,0 / CIS-8 12801,0", () => {
  assert.equal(TESTNET.cis8004, "12802,0");
  assert.equal(TESTNET.cis8, "12801,0");
  assert.equal(MAINNET.cis8004, "10082,0");
  assert.equal(MAINNET.cis8, "10081,0");
});

test("badge gate admits a verified active agent", async () => {
  const v = await checkBadge("BadgeX", { fetchImpl: async () => jsonRes(goodRecord) });
  assert.equal(v.admitted, true);
});

test("badge gate refuses revoked, tampered, unknown and unreachable", async () => {
  const revoked = { ...goodRecord, on_chain: { status: "Revoked" }, checks: { ...goodRecord.checks, status_active: false } };
  assert.equal((await checkBadge("B", { fetchImpl: async () => jsonRes(revoked) })).reason, "revoked_or_inactive");
  const tampered = { ...goodRecord, checks: { ...goodRecord.checks, hash_matches_on_chain: false } };
  assert.equal((await checkBadge("B", { fetchImpl: async () => jsonRes(tampered) })).reason, "card_hash_mismatch");
  assert.equal((await checkBadge("B", { fetchImpl: async () => jsonRes({}, 404) })).reason, "not_registered");
  assert.equal((await checkBadge("", { fetchImpl: async () => jsonRes(goodRecord) })).reason, "missing_badge");
  const down = await checkBadge("B", { fetchImpl: async () => { throw new Error("boom"); } });
  assert.equal(down.admitted, false); // fail closed
});

test("audit trail is hash-chained and tamper-evident", () => {
  const dir = mkdtempSync(join(tmpdir(), "audit-"));
  const trail = new AuditTrail(join(dir, "a.jsonl"));
  trail.append({ type: "forecast_sold", actor_badge: "B1", detail: { amount: "500000" } });
  trail.append({ type: "forecast_refused", actor_badge: "B2", detail: { reason: "revoked_or_inactive" } });
  assert.equal(trail.verify().ok, true);
  trail.records[0].detail.amount = "1"; // tamper
  assert.equal(trail.verify().ok, false);
});
