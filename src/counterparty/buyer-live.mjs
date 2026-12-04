// Live demo buyer (Day 3): a counterparty agent that buys one forecast.
//   1. GET /forecast with Listy's badge -> expect HTTP 402 + requirements
//   2. Build the x402 payment payload with the BUYER account key
//      (@x402/concordium exact client scheme; transfer is sponsor-co-signed,
//      so the buyer pays 0.5 CCD and no gas)
//   3. Retry with the PAYMENT-SIGNATURE header -> forecast + audit record
// Env (local.env, testnet only): BUYER_ACCOUNT, BUYER_KEY
// Usage: node src/counterparty/buyer-live.mjs [baseUrl]
import { readFileSync, existsSync } from "node:fs";

if (existsSync("local.env")) {
  for (const line of readFileSync("local.env", "utf8").split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}
const { BUYER_ACCOUNT, BUYER_KEY } = process.env;
if (!BUYER_ACCOUNT || !BUYER_KEY) {
  console.error("set BUYER_ACCOUNT and BUYER_KEY in local.env (testnet)");
  process.exit(1);
}
const base = process.argv[2] ?? "http://localhost:4022";
const BADGE = "JyP9XR6jXEkUBXjp1egCN"; // Listy's own verified badge (demo counterparty identity)

const first = await fetch(`${base}/forecast`, { headers: { "x-agent-badge": BADGE } });
console.log("step 1: badge admitted, HTTP", first.status);
const body402 = await first.json();
if (first.status !== 402) { console.log(JSON.stringify(body402, null, 2)); process.exit(1); }
const requirements = body402.accepts[0];
console.log("step 2: requirements:", JSON.stringify(requirements));

const [{ ExactConcordiumScheme }, sdk] = await Promise.all([
  import("@x402/concordium/exact/client"),
  import("@concordium/web-sdk"),
]);
const scheme = new ExactConcordiumScheme({
  accountAddress: sdk.AccountAddress.fromBase58(BUYER_ACCOUNT),
  signer: sdk.buildBasicAccountSigner(BUYER_KEY),
});
const created = await scheme.createPaymentPayload(2, requirements);
const header = Buffer.from(JSON.stringify({
  ...created,
  scheme: "exact",
  network: requirements.network,
  accepted: requirements,
})).toString("base64");

const second = await fetch(`${base}/forecast`, {
  headers: { "x-agent-badge": BADGE, "payment-signature": header },
});
console.log("step 3: paid request, HTTP", second.status);
console.log(JSON.stringify(await second.json(), null, 2));
