// Live entrypoint: forecast server + real facilitator (Day 3).
// Loads secrets from local.env (gitignored, testnet only), wires the
// facilitator into the app, and serves on PORT (default 4022).
//   LISTY_PAY_TO       recipient of forecast payments (Yan's main account)
//   FACILITATOR_ACCOUNT sponsor account (= SPONSOR_ACCOUNT)
import { readFileSync, existsSync } from "node:fs";

if (existsSync("local.env")) {
  for (const line of readFileSync("local.env", "utf8").split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}
process.env.LISTY_PAY_TO ??= "4RNVhxZyU8PNuDWbpHFVYdAgWUSgbSqAQuwZkj4oSgtypxS5kB";
if (process.env.SPONSOR_ACCOUNT) process.env.FACILITATOR_ACCOUNT ??= process.env.SPONSOR_ACCOUNT;

const { createFacilitator } = await import("./facilitator.mjs");
const { createApp } = await import("./forecast-server.mjs");

const facilitator = await createFacilitator();
const app = createApp({ verifyPayment: (h, r) => facilitator.verifyAndSettle(h, r) });
const port = process.env.PORT ?? 4022;
app.listen(port, () =>
  console.log(`listy LIVE forecast service on :${port} — feePayer ${facilitator.feePayer}, payTo ${process.env.LISTY_PAY_TO}`),
);
