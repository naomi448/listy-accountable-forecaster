// Badge gate for the Concordium Agent Registry (testnet-first).
// A counterparty is admitted only when ALL of these hold:
//   found (on-chain registration exists), Active (not revoked),
//   card hash matches the on-chain metadata_hash, badge_valid === true.
// Fail closed: any network/registry error refuses the counterparty.

export const BADGE_CHECK_BASE =
  process.env.BADGE_CHECK_BASE ?? "https://agent-registry-mcp.concordium.com";

export const TESTNET = {
  chain: "ccd:4221332d34e1694168c2a0c0b3fd0f27",
  cis8004: "12802,0",
  cis8: "12801,0",
};

export const MAINNET = {
  chain: "ccd:9dd9ca4d19e9393877d2c44b70f89acb",
  cis8004: "10082,0",
  cis8: "10081,0",
};

/**
 * Verify a badge (CIS-2 token address, e.g. "JyP9U8ewSjxyopPwq3PKf")
 * against the hosted Agent Registry badge-check endpoint.
 * @returns {{admitted: boolean, reason: string, record: object|null}}
 */
export async function checkBadge(badge, { fetchImpl = fetch, base = BADGE_CHECK_BASE } = {}) {
  if (!badge || typeof badge !== "string") {
    return { admitted: false, reason: "missing_badge", record: null };
  }
  let res;
  try {
    res = await fetchImpl(`${base}/v1/badge-check/${encodeURIComponent(badge)}`);
  } catch (err) {
    return { admitted: false, reason: `registry_unreachable:${err.message}`, record: null };
  }
  if (res.status === 404) return { admitted: false, reason: "not_registered", record: null };
  if (!res.ok) return { admitted: false, reason: `registry_http_${res.status}`, record: null };

  const record = await res.json();
  const c = record.checks ?? {};
  if (!c.on_chain_agent_found) return { admitted: false, reason: "not_registered", record };
  if (!c.status_active || record.on_chain?.status !== "Active")
    return { admitted: false, reason: "revoked_or_inactive", record };
  if (!c.hash_matches_on_chain) return { admitted: false, reason: "card_hash_mismatch", record };
  if (!record.badge_valid) return { admitted: false, reason: "badge_invalid", record };
  return { admitted: true, reason: "verified", record };
}

/** Express-style middleware: requires header `x-agent-badge`. */
export function badgeGateMiddleware(opts = {}) {
  return async (req, res, next) => {
    const badge = req.headers?.["x-agent-badge"];
    const verdict = await checkBadge(badge, opts);
    req.badgeVerdict = verdict;
    if (!verdict.admitted) {
      return res.status(verdict.reason === "missing_badge" ? 401 : 403).json({
        error: "counterparty_not_verified",
        reason: verdict.reason,
      });
    }
    return next();
  };
}
