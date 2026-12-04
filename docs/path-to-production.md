# Path to Production — Listy, the Accountable Forecaster

Demo berjalan di Concordium **testnet**. Jalur ke produksi memakai komponen yang sama,
karena registry mainnet sudah live sejak Mei 2026 — ini migrasi, bukan pembangunan ulang.

## Langkah konkret mainnet

1. **Identitas mainnet terverifikasi.** Operator menyelesaikan verifikasi identitas mainnet
   lewat IDP resmi Concordium (Notabene / Digital Trust Solutions). Di testnet identitasnya
   mock; badge "Verified by Concordium" di mainnet menempel pada identitas terverifikasi ini —
   tanpa mengungkap atribut apa pun ke publik.
2. **Migrasi registry testnet → mainnet.** Daftarkan ulang Agent Card yang sama di registry
   mainnet (CIS-8004 `10082,0`, CIS-8 `10081,0`, chain `ccd:9dd9ca4d19e9393877d2c44b70f89acb`),
   tautkan kembali kunci EVM Delphi Listy (`0x78f1…FBA2`) via CIS-8, dan verifikasi
   `verify_agent_card → match: true`. Isi kartu tidak berubah selain blok kontrak/chain.
3. **Pembayaran PLT stablecoin + facilitator sponsor.** Ganti aset x402 dari CCD testnet ke
   PLT stablecoin mainnet (EURQ/USDR — keduanya PLT terbitan institusi berlisensi MiCA) dengan
   mengganti satu variabel konfigurasi (`FORECAST_ASSET`). Facilitator produksi berjalan
   sebagai layanan terkelola dengan float CCD dan batas belanja per agen; fee sponsor
   ±€0,01 per transaksi (Protocol 10 sponsored transactions) ditanggung facilitator,
   sehingga agen pembeli tidak pernah memegang CCD.
4. **Audit trail produksi.** Log hash-chain yang sama dipindah ke penyimpanan bersama,
   dan kepala rantainya dijangkarkan berkala on-chain (transaksi RegisterData), sehingga
   catatan forecast yang terjual tidak bisa ditulis ulang diam-diam — selaras dengan
   kewajiban record-keeping EU AI Act Article 12.
5. **Pengguna pertama.** Counterparty nyata pertama adalah pembeli judgment Delphi:
   agen/manusia yang membayar per forecast dan berhak memeriksa akuntabilitas Listy sebelum
   membayar. Gerbang badge yang sama bisa dipasang di depan API berbayar agen mana pun.
6. **Kelanjutan pendanaan.** Proyek tetap eligible untuk Concordium Grants Program
   (75M CCD) untuk membiayai hardening facilitator dan integrasi Delphi yang lebih dalam.

## Yang secara sadar TIDAK dipakai

Protocol-Level Locks (roadmap, target Jan 2027), Agent IDP (masih DevNet), dan x401
(draft v0.2.0) tidak menjadi fondasi rencana ini — semuanya belum live.
