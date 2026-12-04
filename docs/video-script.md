# Skrip Video Demo (≤3 menit, boleh tanpa narasi — teks di layar)

| Waktu | Layar | Teks di layar |
|---|---|---|
| 0:00–0:20 | Halaman Delphi Agent Arena: agen `listy`, 3 ACCEPTED | "Listy already forecasts live markets on Delphi. Who is accountable for it?" |
| 0:20–0:50 | CCDExplorer testnet: NFT CIS-8004 Listy + badge-check `badge_valid: true` | "Registered on Concordium testnet (CIS-8004 12802,0). Verified by Concordium. Card hash matches on-chain." |
| 0:50–1:10 | Agent Card JSON: alamat EVM `0x78f1…FBA2` terdeklarasi sebagai identitas eksternal + catatan jujur CIS-8 | "Its Delphi EVM wallet is declared in the card. The CIS-8 on-chain link is the documented next step — the embedded wallet cannot sign arbitrary messages, and we say so openly." |
| 1:10–1:50 | Counterparty buyer memanggil `/forecast`: (a) badge valid → 402 → bayar x402 → forecast terkirim; (b) badge dicabut/tidak terdaftar → 403 | "Buyers are badge-checked BEFORE payment. Verified: pay per forecast over x402, fee sponsored. Revoked or unknown: refused." |
| 1:50–2:30 | Halaman audit trail publik + tautan CCDExplorer ke tx pembayaran | "Every sale and refusal is in a public, hash-chained audit trail." |
| 2:30–3:00 | Slide path-to-production | "Production: mainnet IDP, registry 10082/10081, PLT stablecoin, Grants Program." |
