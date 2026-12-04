#!/usr/bin/env node
// Fill the Agent Card template once Yan's testnet account exists (and again
// after mint, once token_id / token address are known). Writes the EXACT bytes
// to host — never reformat the output, its SHA-256 is anchored on-chain.
// Usage:
//   node scripts/build-card.mjs --owner <BASE58> --card-url <URL> --repo-url <URL> \
//     [--token-id <n> --token-address <BASE58_TOKEN>]
// Output: agent-card/agent-card.json + prints its SHA-256 (metadata_hash_hex).

import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const args = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, "")] = process.argv[i + 1];

let text = readFileSync(new URL("../agent-card/agent-card.template.json", import.meta.url), "utf8");
const subs = {
  __OWNER_ACCOUNT__: args.owner ?? "__OWNER_ACCOUNT__",
  __CARD_URL__: args["card-url"] ?? "__CARD_URL__",
  __REPO_URL__: args["repo-url"] ?? "__REPO_URL__",
  __TOKEN_ID__: args["token-id"] ?? "__TOKEN_ID__",
  __TOKEN_ADDRESS__: args["token-address"] ?? "__TOKEN_ADDRESS__",
};
for (const [k, v] of Object.entries(subs)) text = text.split(k).join(v);
JSON.parse(text); // must stay valid JSON
const out = new URL("../agent-card/agent-card.json", import.meta.url);
writeFileSync(out, text);
console.log("wrote agent-card/agent-card.json");
console.log("sha256 (metadata_hash_hex):", createHash("sha256").update(text, "utf8").digest("hex"));
const missing = Object.entries(subs).filter(([, v]) => v.startsWith("__")).map(([k]) => k);
if (missing.length) console.log("still placeholders:", missing.join(", "));
