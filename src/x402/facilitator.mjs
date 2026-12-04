// Real x402 facilitator wiring for Concordium testnet, built on the official
// @x402/concordium package (exact scheme). The facilitator is the SPONSOR:
// it co-signs the buyer's transfer, pays the CCD network fee, submits the
// transaction and waits for finalization. The buyer never holds CCD for gas.
//
// Required env (testnet ONLY — keys live in a local .env, never in git):
//   SPONSOR_ACCOUNT   Base58 testnet account that pays fees (funded via faucet)
//   SPONSOR_KEY       Ed25519 private key hex for that account (wallet export)
//   CONCORDIUM_GRPC   default grpc.testnet.concordium.com:20000
//
// Fixed 4 Dec 2026: SDK v12's ConcordiumGRPCClient takes a transport, not
// (host, port) — the old wiring threw "this._transport.mergeOptions is not a
// function". The @x402/concordium helper toConcordiumFacilitatorSigner builds
// its own node gRPC client from {host, port, useTls}, so we use it directly.

export async function createFacilitator() {
  const { SPONSOR_ACCOUNT, SPONSOR_KEY } = process.env;
  if (!SPONSOR_ACCOUNT || !SPONSOR_KEY) {
    throw new Error("facilitator_not_configured: set SPONSOR_ACCOUNT and SPONSOR_KEY (testnet)");
  }
  const [{ ExactConcordiumScheme }, root] = await Promise.all([
    import("@x402/concordium/exact/facilitator"),
    import("@x402/concordium"),
  ]);
  const grpc = process.env.CONCORDIUM_GRPC ?? "grpc.testnet.concordium.com:20000";
  const [host, port] = root.parseGrpcUrl(grpc);
  const facilitatorSigner = root.toConcordiumFacilitatorSigner(SPONSOR_ACCOUNT, SPONSOR_KEY, {
    host,
    port,
    useTls: true,
    network: "ccd:4221332d34e1694168c2a0c0b3fd0f27",
  });
  const scheme = new ExactConcordiumScheme({ signer: facilitatorSigner, requireFinalization: true });

  return {
    feePayer: SPONSOR_ACCOUNT,
    async verifyAndSettle(paymentHeader, requirements) {
      const payload = JSON.parse(Buffer.from(paymentHeader, "base64").toString("utf8"));
      const verify = await scheme.verify(payload, requirements);
      if (!verify.isValid) return { ok: false, reason: verify.invalidReason ?? "verify_failed" };
      const settle = await scheme.settle(payload, requirements);
      if (!settle.success) return { ok: false, reason: settle.errorReason ?? "settle_failed" };
      return { ok: true, tx: settle.transaction, payer: settle.payer };
    },
  };
}
