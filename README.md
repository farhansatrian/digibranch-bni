# digibranch by BNI

Layanan e-Form digital transaksi cabang Bank BNI dengan integrasi simulasi workstation PC Teller (**ICONs**).

- **Live URL:** https://digibranch-bni.vercel.app
- **Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, `lucide-react`, `qrcode.react`

## Fitur Utama

### 1. Portal Nasabah (Mobile-First & Web Responsif)
- **2 Kanal Akses:** Mode Web Instan (tanpa login, penyamaran nama otomatis demi privasi) & simulasi Login **wondr** (*autofill* rekening favorit, tab Riwayat, dan opsi bukti *paperless* via email).
- **5 Kategori Layanan Transaksi Teller:** Transaksi Tunai (`F0`/`F1`), Transfer (`F2`), Valuta Asing & OTR (`F3` dengan deteksi otomatis *Underlying* & LLD `> USD 10.000`), Setoran Virtual Account (`F4`), dan Warkat Cek/BG (`F5`).
- **Single & Multiple Transaction (`MLT`):** Tambah transaksi langsung lewat panel *slide-down* hingga 50 transaksi per kode, *smart digital nudge* (`> 5` transaksi), berlaku 1 jam & sekali pakai, dilengkapi QR Code, Barcode 1D, dan ekspor PNG.

### 2. Portal Teller (Simulasi Workstation ICONs)
- Pencarian kode referensi manual / *scan* QR & daftar kode masuk *real-time* (sinkron via `localStorage`).
- Tampilan *read-only* terkunci, indikator kanal asal (`Web` vs `wondr`), dukungan tabel *multi-transaction* (`Menunggu / Selesai / Ditolak`), dan **Otorisasi Penyelia (Oto Super)**.
- **Guardrail Operasional:** *Auto-Inquiry `9007`* anti *double-posting* Virtual Account (dengan cetak ulang bukti validasi) & pemulihan *Socket Error* OTR (*Retry* dari kode referensi tanpa input ulang).
- Widget **Pemanggil Antrean** terintegrasi di panel samping PC Teller (tanpa *booking* antrean online).

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Build Produksi

```bash
npm run build
```

> Seluruh nomor rekening, identitas nasabah, nomor VA, dan kredensial di dalam aplikasi bersifat fiktif.
