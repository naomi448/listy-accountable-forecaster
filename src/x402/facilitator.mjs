// Real x402 facilitator wiring for Concordium testnet, built on the official
// @x402/concordium package (exact scheme). The facilitator is the SPONSOR:
// it co-signs the buyer's transfer, pays the CCD network fee, submits the
// transaction and waits for finalization. The buyer never holds CCD for gas.
//
// Required env (testnet ONLY — keys live in a local .env, never in git):
//   SPONSOR_ACCOUNT   Base58 testnet account that pays fees (funded via faucet)
//   SPONSOR_KEY       Ed25519 private key hex for that account (wallet export)
//   CONCORDIUM_GRPC   default https://grpc.testnet.concordium.com:20000
//
// This module lazy-loads the SDK so unit tests and the badge-gate demo run
// without any keys configured.

export async function createFacilitator() {
  const { SPONSOR_ACCOUNT, SPONSOR_KEY } = process.env;
  if (!SPONSOR_ACCOUNT || !SPONSOR_KEY) {
    throw new Error("facilitator_not_configured: set SPONSOR_ACCOUNT and SPONSOR_KEY (testnet)");
  }
  const [{ ExactConcordiumScheme }, sdk] = await Promise.all([
    import("@x402/concordium/exact/facilitator"),
    import("@concordium/web-sdk"),
  ]);
  const grpcUrl = process.env.CONCORDIUM_GRPC ?? "https://grpc.testnet.concordium.com:20000";
  const { host, port } = new URL(grpcUrl);
  const grpcClient = new sdk.ConcordiumGRPCClient(host, Number(port || 20000), undefined, {
    timeout: 15000,
  });
  const sponsorSigner = sdk.buildBasicAccountSigner(SPONSOR_KEY);
  const facilitatorSigner = sdk.toConcordiumFacilitatorSigner
    ? sdk.toConcordiumFacilitatorSigner(sdk.AccountAddress.fromBase58(SPONSOR_ACCOUNT), sponsorSigner, grpcClient)
    : { accountAddress: sdk.AccountAddress.fromBase58(SPONSOR_ACCOUNT), signer: sponsorSigner, grpcClient };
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
