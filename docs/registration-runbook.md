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
