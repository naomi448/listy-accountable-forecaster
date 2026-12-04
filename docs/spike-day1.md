# Hari 1 Spike — Concordium testnet, diverifikasi live 4 Des 2026

Semua angka di bawah dicek langsung hari ini (bukan dari ingatan / laporan lama).

## 1. Indeks kontrak registry — TERKONFIRMASI, dan angka testnet BERBEDA dari mainnet

| Kontrak | Mainnet | Testnet |
|---|---|---|
| CIS-8004 Agent Registry | `10082,0` | **`12802,0`** |
| CIS-8 External Key Registry | `10081,0` | **`12801,0`** |

- Mainnet: dokumentasi resmi Concordium (Agent Registry reference, dibaca 4 Des).
- Testnet: endpoint resmi `GET https://agent-registry-mcp.concordium.com/v1/badge-check/JyP9U8ewSjxyopPwq3PKf`
  (agen Warrant, token 1549) mengembalikan `expected.contracts = { cis8004: "12802,0", cis8: "12801,0" }`
  dan `expected.chain = "ccd:4221332d34e1694168c2a0c0b3fd0f27"` — cocok dengan contoh CAIP-10/CAIP-19
  untuk testnet (`12802.0`) dan dengan adapter CIS-8004 testnet pihak ketiga (Lumen).
- **Implikasi:** angka 10082/10081 di analisis awal adalah angka *mainnet*. Memakainya di testnet
  akan membuat badge-check gagal (`contracts_match: false`). Repo ini memakai 12802/12801 untuk testnet.

Chain ID: mainnet `ccd:9dd9ca4d19e9393877d2c44b70f89acb` · testnet `ccd:4221332d34e1694168c2a0c0b3fd0f27`.

## 2. Layanan hosted — LIVE dan bisa dipakai tanpa akun

- MCP server: `https://agent-registry-mcp.concordium.com/mcp` (tools `build_agent_card`,
  `build_register`, `verify_agent_card`, `build_cis8_canonical_bytes`, `build_cis8_register`,
  `build_set_agent_uri`, `build_transfer`, `check_agent`).
- REST (tanpa auth, CORS terbuka): `GET /v1/badge-check/{badge}`, `/v1/check-badge/{badge|account}`,
  `/v1/verify-agent-card/{badge}`, `/v1/get-badge-JSON/{badge}`, `/v1/build-set-agent-uri/{badge}`.
  Badge-check untuk agen Warrant testnet mengembalikan `badge_valid: true` dengan semua checks hijau.
- Indexer: `https://agent-registry-indexer.concordium.com/agents?network=testnet` — live,
  1.722 agen testnet terindeks saat spike (status endpoint: lag 0 blok).
- Pola kartu yang valid tersedia sebagai acuan: kartu Warrant (token 1549, testnet) — struktur
  A2A + ekstensi badge persis seperti yang dipakai draf kartu Listy di repo ini.

## 3. CIS-8 (tautan kunci EVM) — kontrak ada, pemakaian testnet masih tipis

- Kontrak CIS-8 testnet `12801,0` terkonfirmasi lewat badge-check di atas.
- Indexer `/cis8/keys?network=testnet` hanya memuat 1 kunci dan field-nya kosong — indeks CIS-8
  testnet tampak belum lengkap. Risiko: verifikasi tautan CIS-8 mungkin harus dibaca langsung
  dari kontrak via node gRPC (`grpc.testnet.concordium.com:20000`), bukan dari indexer.
- Alur tetap sesuai docs: `build_cis8_canonical_bytes` → tanda tangan personal-sign dengan kunci
  EVM Listy (wallet Privy `0x78f1…FBA2`) → `build_cis8_register` → `build_register` dengan
  `external_reference` Cis8. **Catatan keras:** kunci privat wallet Privy tertanam tidak bisa
  diekspor sembarangan — bila personal-sign dari wallet Privy tidak bisa dilakukan, fallback-nya
  adalah menandatangani lewat antarmuka Privy/Delphi yang tersedia, atau (paling buruk) daftarkan
  agen native dulu dan tautkan CIS-8 menyusul lewat `build_set_agent_uri`/registrasi ulang.
  Ini pertanyaan untuk office hours 5 Des / 8 Des bila mentok.

## 4. PLT stablecoin + facilitator testnet — TIDAK ada jalur publik siap pakai; fallback CCD terverifikasi

- Paket resmi `@x402/concordium` ada di npm (terbaru 2.33.0) dengan peran client/server/facilitator
  (`exact` scheme) dan dependensi `@concordium/web-sdk ^12`.
- **Tidak ditemukan endpoint facilitator x402 Concordium testnet yang publik/hosted.** Facilitator
  harus dijalankan sendiri dari paket di atas (ia juga berperan sebagai sponsor fee).
- PLT di testnet: EURQ (Quantoz) diumumkan live di testnet Concordium 28 Okt 2026; USDR (StablR)
  punya deployment testnet di kode referensi r402. Tetapi **tidak ada faucet PLT publik** yang
  ditemukan — memperoleh PLT testnet untuk demo tidak bisa diandalkan.
- Dua entri hackathon yang sudah jalan di testnet (Warrant dan MainsMarker) menyelesaikan x402
  dalam **CCD** (MainsMarker: 500.000 µCCD per panggilan, fee disponsori).
- **Keputusan Hari 1:** aset default = CCD (µCCD, harga 500.000 µCCD/forecast), facilitator lokal
  dari `@x402/concordium`, sponsor = akun sponsor testnet. Kode membuat aset bisa diganti ke PLT
  (`FORECAST_ASSET=EURQ` dsb.) tanpa perubahan alur — itulah jalur mainnet-nya.

## 5. Yang masih butuh akun Yan (tidak bisa dikerjakan builder)

Lihat `docs/yan-steps.md` — halaman proyek Encode, wallet testnet + identitas mock + faucet,
dan (untuk CIS-8) akses tanda tangan wallet Privy Delphi.
