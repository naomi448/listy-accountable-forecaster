// Demo counterparty: a buyer agent that wants one forecast from Listy.
// It presents its own badge; if Listy's gate refuses it (unregistered /
// revoked / tampered card), the purchase stops BEFORE any payment is signed.
// Usage: node src/counterparty/buyer.mjs <badge> [baseUrl]

const [badge, base = "http://localhost:4022"] = process.argv.slice(2);
if (!badge) {
  console.error("usage: buyer.mjs <badge> [baseUrl]");
  process.exit(2);
}

const res = await fetch(`${base}/forecast`, { headers: { "x-agent-badge": badge } });
console.log("status:", res.status);
console.log(await res.text());
if (res.status === 402) {
  console.log(
    "-> badge admitted; server demands x402 payment. In the live demo the buyer " +
      "signs with @x402/concordium (facilitator sponsors the fee) and retries " +
      "with the PAYMENT-SIGNATURE header.",
  );
} else if (res.status === 401 || res.status === 403) {
  console.log("-> REFUSED before payment (this is the demo's negative case).");
}
