# Runbook Registrasi — Listy di Agent Registry Testnet

Urutan persis begitu Yan memberikan alamat akun testnet + URL repo publik.
Semua payload dibangun oleh MCP resmi (`scripts/mcp-call.mjs`); **tanda tangan selalu
di wallet Yan** — tidak ada kunci privat yang masuk repo/chat.

Sudah terkonfirmasi live 4 Des: MCP punya 41 tool (skema penuh: `docs/mcp-tools-list.json`);
`contract_info` testnet = CIS-8004 `12802,0` (module `0e574737…a7d3eb`),
CIS-8 `12801,0` (module `3236c12f…bee9d1d`), explorer `https://testnet.ccdscan.io`.

## Langkah 1 — Bangun kartu (pra-mint, tanpa token_id)

```
node scripts/mcp-call.mjs build_agent_card '{
  "network":"testnet",
  "name":"Listy, the Accountable Forecaster",
  "description":"<dari agent-card.template.json>",
  "agent_uri":"<URL raw agent-card.json di repo publik>",
  "owner_account":"<ALAMAT_TESTNET_YAN>"
}'
```
Tool mengembalikan JSON kanonik + sha256. Host JSON itu **persis byte-nya** di `agent_uri`
(push ke repo; jangan format ulang).

## Langkah 2 — Registrasi on-chain

```
node scripts/mcp-call.mjs build_register '{
  "network":"testnet",
  "sender":"<ALAMAT_TESTNET_YAN>",
  "agent_uri":"<URL kartu>",
  "metadata_hash_hex":"<sha256 dari langkah 1>"
}'
```
→ payload siap tanda tangan dikirim ke Yan → Yan tanda tangani & submit di wallet →
terima `token_id` + tautan testnet.ccdscan.io.

## Langkah 3 — Sisipkan badge bertoken (atasi telur-ayam tokenAddress)

```
node scripts/mcp-call.mjs build_agent_badge '{
  "network":"testnet","owner_account":"<ALAMAT>","token_id":<TOKEN_ID>,
  "card_url":"<URL kartu>"
}'
```
→ host JSON baru persis byte-nya, lalu pin hash baru:
```
node scripts/mcp-call.mjs build_set_agent_uri '{...token_id, agent_uri, metadata_hash_hex baru...}'
```
→ Yan tanda tangani lagi. Verifikasi: `verify_agent_card` harus `match: true` dan
badge-check harus `badge_valid: true` dengan `contracts_match: true`.

## Langkah 4 — CIS-8: tautkan wallet EVM Delphi (0x78f1…FBA2)

Prasyarat teknis yang jujur: `build_cis8_canonical_bytes` butuh **kunci publik EVM
uncompressed (hex)**, bukan sekadar alamat. Wallet Privy tertanam tidak menampilkan
kunci publiknya. Dua jalur:
- **Jalur A (pemulihan dari tanda tangan):** Yan menandatangani satu pesan arbitrer
  lewat antarmuka Privy/Delphi; kunci publik dipulihkan dari tanda tangan itu
  (ecrecover) — tidak butuh ekspor kunci apa pun.
- **Jalur B (tanya office hours 5/8 Des):** apakah ada jalur CIS-8 hanya-dengan-alamat
  atau contoh untuk wallet tertanam.
Setelah canonical bytes didapat dari MCP, Yan menandatangani bytes itu dengan
personal-sign Privy → `build_cis8_register` → Yan submit → `build_set_external_reference`
pada agen. Bila kedua jalur mentok: registrasi native (langkah 1–3) tetap sah dan kuat;
CIS-8 ditandai menyusul di submisi, bukan digantikan klaim palsu.

## Langkah 5 — x402 end-to-end

- Sponsor: akun testnet kedua (boleh akun demo dari wallet Yan) diisi faucet;
  kunci ekspornya masuk `.env` lokal server demo (`SPONSOR_ACCOUNT`/`SPONSOR_KEY`),
  tidak pernah ke git/chat.
- Buyer demo: akun testnet ketiga dengan CCD secukupnya; client `@x402/concordium`
  menandatangani transfer bersponsor; facilitator (`src/x402/facilitator.mjs`)
  verify → settle → finalisasi; forecast terkirim; penjualan tercatat di audit trail
  dengan tautan `https://testnet.ccdscan.io/transaction/<hash>`.

## Live state (4 Dec 2026, builder)
- Yan testnet account: `4RNVhxZyU8PNuDWbpHFVYdAgWUSgbSqAQuwZkj4oSgtypxS5kB` — verified on-chain via wallet-proxy: account index 20273, balance 20,000 CCD (faucet done), nonce 1.
- Agent Card v1 built with owner + card-url + repo-url (naomi448/listy-accountable-forecaster): sha256 `a91702968035774812ce3b0d949255061071f8bad5352aa8982ec81dcb2098c7`. Token placeholders remain (filled after mint).
- Next blocker: Yan creates the empty public repo, builder pushes, card goes live at its raw URL, then build_register.

## Live state update (4 Dec 11:38 WIB)
- Token scope fixed by Yan; repo published via Git Data API: main = 8e4f203f (21 files). Raw card live, sha256 of hosted bytes == a9170296…c8c7 ✓.
- build_register payload built (payloads/register.json): CIS-8004.register @12802,0, energy 30000, sender = Yan's account.
- Signing route: official app https://agent-registry.concordium.com (Developer view → Connect Wallet testnet → Register). Yan screenshots the form before submitting; builder dictates exact fields. Fallback if the app cannot take our URI+hash: custom GitHub Pages signing page using the wallet API with parameter_hex.

## Live state update 2 (4 Des 11:44–11:52 WIB)
- REGISTERED via the official app wizard: token_id **1723**, token address **JyP9XR6jXEkUBXjp1egCN**, status Active, owner = Yan, agent_uri = our raw card URL. BUT the app anchored metadata_hash 69df4dbc… ≠ card sha256 a9170296… (the app computes its hash its own way) → verify_agent_card match:false, badge-check hash_matches_on_chain:false (badge itself present + well-formed).
- Fix executed builder-side: build_agent_badge → new card (skills preserved, registrations include agentId 1723, tokenAddress + verifyUrl filled), sha256 609e7801…6a31, hosted (GitHub main b9ff528b; raw bytes verified == 609e7801). build_set_agent_uri payload saved (payloads/set-agent-uri.json).
- Remaining: Yan signs ONE setAgentURI tx (via app agent-manage UI if present, else the fallback signing page), then verify_agent_card must return match:true and badge-check badge_valid:true.

## Live state update 3 (4 Des 11:50 WIB)
- Registry app has NO update-URI UI (Yan checked the agent detail page — Overview only). Fallback built: signing page on GitHub Pages (gh-pages branch, commit 572b0d16): https://naomi448.github.io/listy-accountable-forecaster/sign.html — bundles @concordium/browser-wallet-api-helpers + web-sdk, sends exactly the MCP payload (CIS-8004.setAgentURI @12802,0, token 1723, hash 609e7801…), guards on the expected account. Source kept in repo sign-page/.

## Live state update 4 (4 Des 12:57–13:05 WIB)
- Yan submitted via the signing page; tx 69efd7f1…a181 was REJECTED by the contract (reason -2147483648, parameter-parse class; ~6.68 testnet CCD fee burned, no other effect). On-chain hash unchanged (69df4dbc…). All other badge-check fields pass (token_address/owner/contracts/verify_url all match) — only hash_matches_on_chain fails.
- Fix route: community tool "Pin your Agent Card" (x402 Doctor, x402-doctor.fizzl.eu/concordium-agent.html) — built exactly for this: hashes the card as served and submits setAgentURI from the user's wallet. Inputs: badge JyP9XR6jXEkUBXjp1egCN + our raw card URL. Spec (proposals.concordium.com CIS-8004) confirms SetAgentURIParam ::= (token_id: AgentTokenId)(agent_uri: OptionalString)(metadata_hash: OptionalHash256).

## Live state update 5 (4 Des 13:05 WIB) — BADGE VALID ✓
- Yan pinned via x402 Doctor page. Independent verification by builder: badge-check **badge_valid: true**, ALL checks pass, issues: []; verify_agent_card **match: true**; on-chain metadata_hash = 609e7801…6a31 == served card SHA-256. Registration + badge milestone COMPLETE.
- Remaining Day-2 tail: CIS-8 link of the Delphi EVM key (0x78f1…FBA2). NOTE: the x402-doctor step-3 flow assumes MetaMask holds the EVM key — ours is a Privy embedded wallet, so do NOT use its "Find my key" with MetaMask. Route stays: recover public key from a Privy/Delphi message signature (ecrecover), then CIS-8 register + setExternalReference.

## Live state update 6 (4 Des 13:19 WIB) — CIS-8 Path A CLOSED
- Builder explored the signed-in Delphi UI via Yan's Chrome (explore-only, nothing signed/exported/changed). Findings: account menu shows only Copy wallet address / DEPOSIT / WITHDRAW / Disconnect; profile Edit = username only; NO Sign Message, NO Export Wallet anywhere; /settings and /api-keys are 404. Delphi's security page confirms the auth stack is Privy, but the app does not surface Privy signing/export.
- Consequence: CIS-8 public-key recovery via a Delphi/Privy UI signature is NOT possible. Remaining route: office-hours question (Fri 5 Dec / Tue 8 Dec 22:00 WIB) — is there an address-only or embedded-wallet path for CIS-8? If none: ship native-only and state CIS-8 honestly as a production follow-up (see docs/path-to-production.md). Never claim the link.

## Live state update 7 (4 Des 13:2x WIB) — Day 3 prep done, waiting on Yan's accounts
- ROOT CAUSE of the Day-1 gRPC error found and fixed: SDK v12 ConcordiumGRPCClient takes a transport object; the Node entry is ConcordiumGRPCNodeClient from @concordium/web-sdk/nodejs. Verified live: getAccountInfo on Yan's account OK (nonce 4 after the pin, balance 19,954.578501 CCD).
- facilitator.mjs rewritten on @x402/concordium's toConcordiumFacilitatorSigner(address, keyHex, {host, port, useTls, network}); forecast-server feePayer now from env; new serve-live.mjs (wires facilitator, payTo = Yan main account) and buyer-live.mjs (real x402 client: 402 -> createPaymentPayload -> PAYMENT-SIGNATURE retry). Tests still pass.
- Waiting on Yan: create listy-sponsor + listy-buyer accounts, fund 100 CCD each, export account keys, upload both export JSONs here. Then builder extracts keys to local.env (gitignored), runs the live settlement, verifies the tx on-chain.

## Live state update 8 (4 Des 13:36 WIB) — DAY 3 COMPLETE: x402 SETTLED ON-CHAIN ✓
- Yan created listy-sponsor (3faJbERP6h4BVvLatPBNqueZzX5u6no9QATTrYnruYN6jLGB8v, idx 20282) and listy-buyer (44Mb7AHRfMtWPXRoU3Q7t1foCJR5sDANj2yJeRgBTm6qgHCLPG, idx 20283); builder funded BOTH via the wallet-proxy faucet endpoint (20,000 CCD each) — no manual faucet needed.
- Keys arrived as ONE uploaded text file (never chat text); builder verified each key against the on-chain credential verify key (both matched), wrote local.env (mode 600, gitignored), and shredded the upload.
- Bug found live: @x402/concordium signals native CCD with asset "CCD" (a CAIP-19 string is misread as a PLT id and crashes the client) — forecast-server fixed accordingly.
- LIVE RUN: buyer -> 402 -> signed payload -> HTTP 200, forecast served, audit seq 2. Settlement tx 04d8fb1f5bb9cd2ba561f585e7d0b8b6ac6977cc2ec843ebca440efe5b3a13ac. Balance proof: buyer 20,000 -> 19,999.5 CCD (paid exactly 0.5, zero gas), sponsor paid the fee (20,000 -> 19,994.721233), payTo (Yan main) +0.5 CCD exactly (19,954.578501 -> 19,955.078501).

## Live state update 9 (4 Des 14:07 WIB) — RE-PIN SELESAI, BADGE VALID DENGAN KARTU JUJUR ✓
- Honesty fix required a re-pin (new card sha256 75b33e08…). The Chrome extension's confirmation prompt wedged (stale pending request; nonce stayed 4, nothing sent). Yan imported the wallet into Edge (his own seed, never shared) and the pin went through immediately.
- Independent verification: badge-check badge_valid: true, ALL checks pass, issues: []; verify_agent_card match: true; on-chain hash 75b33e08… == served card. The live card now declares the EVM wallet honestly (CIS-8 = documented next step, not a claim).
- Remaining: Day 5 only — demo video (Yan records) + Encode fields + submit click by Yan, target Tue 9 Dec evening WIB.

## Live state update 10 (4 Des 14:45 WIB) — VIDEO DEMO SELESAI ✓
- Yan recorded the full demo in one take (~1:48, under the 3:00 cap): Delphi standings (listy, 19 attempts, 3 accepted) → badge-check (badge_valid: true) → agent card (honest CIS-8 text visible) → audit trail before (seq 0-3) → live run during the pause (seq 4 refusal + seq 5 sale, tx 30ba8f11ac175f11656ecc2bba9df9bfcfbaa0a178a7ea7bc033b1271b8b0583) → audit trail after (6 records) → CCDExplorer tx page (Sponsored, Success) → path-to-production (English).
- Builder reviewed the uploaded video frame-by-frame: all six segments present and legible; take accepted, no re-record needed. Remaining: Yan uploads to YouTube (unlisted OK) and shares the link; then Encode fields + submit (target Tue 9 Dec evening WIB).

## Live state update 11 (4 Des 14:52 WIB) — VIDEO TERUNGGAH ✓ PAKET 100% LENGKAP
- Yan asked Muse to handle the upload. Original Snipping Tool file was 95 MB; compressed losslessly-enough to 6.2 MB at full 1898px width (CRF 27) as ~/workspace/user/files/listy-demo.mp4, then uploaded via Yan's own Chrome to his existing YouTube channel: https://www.youtube.com/watch?v=DaQ5eEBrViw — Unlisted (verified twice), title/description as drafted, not made for kids, processing complete, no copyright issues, duration 1:50.
- Submission draft updated with the video URL. The package is now complete in every field. Remaining: Yan fills the Encode project fields from docs/submission-draft.md and clicks submit — target Tue 9 Dec evening WIB, hard deadline Thu 10 Dec 06:59 WIB. Optional tail: CIS-8 office-hours question Fri 5 Dec / Tue 8 Dec 22:00 WIB.

## Live state update 12 (4 Des 15:23 WIB) — SUBMITTED ✓✓
- Yan ordered "gas submit sekarang" and then explicitly delegated the final click ("handle, nanti kalau ada bagian yang kamu gak bisa kubantu"). All Encode fields were filled via Yan's Chrome (name, final honest description, Submission Details, Code link, Demo Video link, Testnet link = badge-check URL — all green-validated; components: Agent Registry & badge, x402, Sponsored transactions, MCP server; path-to-mainnet filled).
- "Submit Checkpoint" clicked 15:23:20 WIB → "Success! Your submission has been saved." Programme page now shows Checkpoint 2/2 "Final Submissions" with "View / Edit Submission" (still editable until the deadline, Thu 10 Dec 06:59 WIB). Judging 10-11 Dec 2026.
- BUILD COMPLETE. Optional tail only: CIS-8 office-hours question (Fri 5 Dec / Tue 8 Dec 22:00 WIB) — even a positive answer would only enrich the repo/docs, the submission stands as is.
