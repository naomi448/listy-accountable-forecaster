// Public, hash-chained audit trail (EU AI Act Art. 12 style record-keeping).
// Each record links to the previous record's SHA-256, so any later edit is
// detectable. Records are append-only JSONL; the chain head can optionally be
// anchored on Concordium testnet via a RegisterData transaction (Hari 4).

import { createHash } from "node:crypto";
import { appendFileSync, readFileSync, existsSync } from "node:fs";

export function canonical(obj) {
  if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
  if (Array.isArray(obj)) return `[${obj.map(canonical).join(",")}]`;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonical(obj[k])}`).join(",")}}`;
}

export const sha256Hex = (text) => createHash("sha256").update(text, "utf8").digest("hex");

export class AuditTrail {
  constructor(path) {
    this.path = path;
    this.records = existsSync(path)
      ? readFileSync(path, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l))
      : [];
  }

  get head() {
    return this.records.length ? this.records[this.records.length - 1].record_hash : "GENESIS";
  }

  append({ type, actor_badge = null, detail = {}, explorer_links = [] }) {
    const record = {
      seq: this.records.length,
      ts: new Date().toISOString(),
      type,
      actor_badge,
      detail,
      explorer_links,
      prev_hash: this.head,
    };
    record.record_hash = sha256Hex(canonical(record));
    appendFileSync(this.path, JSON.stringify(record) + "\n");
    this.records.push(record);
    return record;
  }

  verify() {
    let prev = "GENESIS";
    for (const r of this.records) {
      if (r.prev_hash !== prev) return { ok: false, at: r.seq, reason: "prev_hash_break" };
      const { record_hash, ...rest } = r;
      if (sha256Hex(canonical(rest)) !== record_hash)
        return { ok: false, at: r.seq, reason: "record_hash_mismatch" };
      prev = record_hash;
    }
    return { ok: true, records: this.records.length, head: prev };
  }
}
