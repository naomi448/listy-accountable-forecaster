# Langkah Yan — Concordium (yang hanya bisa dilakukan Yan)

Urutan ini yang membuka kunci sisa build. Target: selesai hari ini / besok pagi,
supaya registrasi agen bisa jalan di Hari 2.

## 1. Halaman proyek Encode (pengganti Checkpoint 1) — ±10 menit

1. Buka halaman programme Concordium Trusted Agents di Encode Club (sudah "Registered").
2. Buat proyek baru: **Project Name:** `Listy, the Accountable Forecaster`
3. Description: salin dari `docs/submission-draft.md` bagian "Deskripsi proyek" (boleh dipersingkat).
4. Tim: solo. Simpan. (Submit final dilakukan dari halaman ini nanti, target Selasa 9 Des malam WIB.)

## 2. Wallet testnet + identitas mock + faucet — ±20 menit

1. Install ekstensi **Concordium Wallet for Web** (Chrome/Chromium).
2. Di wallet: pilih jaringan **testnet**.
3. Buat identitas lewat **Concordium testnet IP** — isi atribut sendiri (mock, tanpa dokumen/scan).
4. Buat akun testnet dari identitas itu. **Salin alamat akunnya (Base58, diawali angka, 50 karakter)
   dan kirim ke Muse** — alamat ini publik, aman dibagikan; JANGAN kirim seed phrase / recovery phrase.
5. Minta test CCD: di wallet **Activity → Request CCD** (sekali per akun).

## 3. Discord — ±2 menit (bisa menyusul)

Join server Concordium: https://discord.com/invite/xWmQ5tp dengan akun `sinkachan`,
cari channel hackathon/Encode. Office hours terakhir: **Selasa 8 Des 22:00 WIB**.

## 4. Yang Muse butuhkan dari Yan untuk melanjutkan build

- [ ] Alamat akun testnet (dari langkah 2.4) — untuk mengisi Agent Card + payload registrasi.
- [ ] Konfirmasi halaman proyek Encode sudah dibuat (judul persis di atas).
- [ ] Nanti, saat registrasi: Yan menandatangani payload transaksi di wallet-nya sendiri
      (payload disiapkan Muse lewat MCP `build_register` — Yan hanya klik tanda tangan).
- [ ] Untuk tautan CIS-8: tanda tangan personal-sign dari wallet Privy Delphi
      (`0x78f1…FBA2`) atas canonical bytes yang Muse siapkan — dilakukan lewat antarmuka
      yang Yan kontrol; Muse tidak pernah memegang kunci apa pun.
- [ ] Hari 5 (Sel 8 Des): rekam video demo ≤3 menit (skrip di `docs/video-script.md`)
      dan klik submit final dari halaman proyek.
