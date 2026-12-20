# Atomic Phase Plan — Sora Botanica (E-Commerce D2C Skincare)

Dokumen ini memecah pengerjaan website **Sora Botanica** (Toko Online D2C Skincare Lokal Alami) ke dalam fase-fase atomik yang terukur, bersih, dan terverifikasi.

---

## Phase 0 — Cleanup & Project Foundation
- [x] Membaca `prompt_ai/prompt.md`, `prompt_ai/requirement.md`, `GUIDELINE.md`, dan `AGENTS.md`.
- [ ] Menghapus rute demo `src/app/demo-encryption/` beserta seluruh file di dalamnya.
- [ ] Memperbarui `e2e/app.test.ts` (hapus import & test suite `demo-encryption`, ubah assertion `manifestData.name` menjadi `"Sora Botanica"`).
- [ ] Memperbarui `.env`, `src/app/manifest.ts`, `src/lib/seo.ts`, dan `src/app/sitemap.ts` dengan identitas **Sora Botanica**.
- [ ] Mempertahankan `src/app/_components/theme-switcher.tsx` & `language-switcher.tsx` tetap utuh namun tidak dirender di UI utama.

## Phase 1 — Design System, Tokens & i18n Dictionaries
- [ ] Setup palet Botanical Sage Emerald (`#166534` / dark `#4ade80`), Porcelain Ivory (`#f9faf8` / dark `#0a0f0c`), dan Soft Botanical Sand (`#e7e5dc`) pada `src/app/globals.css` (Tailwind CSS v4 `@theme inline` + dark mode + `:focus-visible` + `overflow-x: clip` + `prefers-reduced-motion`).
- [ ] Memperbarui `src/dictionaries/id.json` dan `src/dictionaries/en.json` dengan struktur key identik (mempertahankan seluruh top-level key lama agar `i18n.test.ts` tetap hijau) serta menambahkan seluruh label e-commerce.
- [ ] Membuat aset visual produk SVG lokal berkualitas tinggi di `public/images/` (untuk dipakai melalui `next/image`).

## Phase 2 — Domain Data, Shipping Engine, Cart Persistence & Pixel Tracker
- [ ] Membuat tipe TypeScript strict di `src/lib/store-types.ts`.
- [ ] Membuat katalog produk D2C Sora Botanica, varian ukuran, stok, gramasi berat, ulasan, tarif ongkir per wilayah & kurir (JNE/J&T/SiCepat/Instan), kode voucher (`SORA15`, `ONGKIRGRATIS`, `GLOW25`), dan metode payment gateway di `src/lib/store-data.ts`.
- [ ] Membuat kalkulator ongkir & validator voucher murni di `src/lib/shipping.ts`.
- [ ] Membuat helper event tracking iklan `src/lib/pixel-tracker.ts` (`ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`) siap integrasi Meta Pixel, TikTok Pixel, dan GA4.
- [ ] Membuat persistence `localStorage` untuk keranjang & pesanan di `src/lib/cart-storage.ts`, `src/lib/order-storage.ts`, dan reactive hook `src/app/_hooks/use-cart.ts`.

## Phase 3 — Shared Storefront Components
- [ ] Membuat custom inline SVG icon library di `src/app/_components/icons.tsx` (tanpa menambah dependency baru).
- [ ] Membuat `src/app/_components/site-header.tsx` (sticky navbar + live cart count badge + mobile menu).
- [ ] Membuat `src/app/_components/site-footer.tsx` (identitas D2C, informasi pengiriman, voucher, hak cipta).
- [ ] Membuat `src/app/_components/cart-drawer.tsx` (slide-over drawer persisten dengan ubah qty, hapus item, voucher, dan CTA checkout).
- [ ] Membuat `src/app/_components/product-card.tsx` (kartu produk responsif dengan quick add-to-cart).
- [ ] Membuat `src/app/_components/shipping-calculator.tsx` (widget estimasi ongkir cepat per kota, berat, dan kurir).
- [ ] Menghubungkan global header, footer, dan cart drawer pada `src/app/layout.tsx`.

## Phase 4 — Core Storefront Pages (End-to-End Shopping Flow)
- [ ] **Homepage (`/`)**: Hero D2C Sora Botanica, kategori skincare, produk best seller, keunggulan beli langsung D2C, banner voucher interaktif, dan ulasan pelanggan.
- [ ] **Katalog Produk (`/produk`)**: Filter kategori, jenis kulit, rentang harga, sorting, dan pencarian real-time terhubung dengan `searchParams`.
- [ ] **Detail Produk (`/produk/[slug]`)**: Galeri foto, selector varian ukuran/harga/stok/gramasi, deskripsi bahan aktif & BPOM, estimasi ongkir cepat, ulasan terverifikasi, tombol "Tambah ke Keranjang" & "Beli Sekarang", serta tracking `ViewContent` & `AddToCart`.
- [ ] **Keranjang Belanja (`/keranjang`)**: Pengelolaan item lengkap, berat total, input & quick-apply voucher (`SORA15`, `ONGKIRGRATIS`), dan ringkasan subtotal.
- [ ] **Checkout & Pembayaran (`/checkout`)**: Form alamat pengiriman tervalidasi, kalkulator ongkir otomatis (kota + berat total + kurir JNE/J&T/SiCepat/Instan), pilihan metode payment gateway simulasi (QRIS, Virtual Account, E-Wallet, Kartu Kredit), penyimpanan pesanan ke `localStorage`, serta tracking `InitiateCheckout` & `Purchase`.
- [ ] **Status & Konfirmasi Pesanan (`/pesanan/[id]`)**: Invoice digital lengkap, instruksi pembayaran, tombol "Simulasikan Pembayaran Lunas", pelacak status pesanan 4 tahap, dan panel inspeksi Pixel Event Log.

## Phase 5 — Testing, Verification & Deployment
- [ ] Menambahkan unit tests di `src/lib/__tests__/store.test.ts` (ongkir, voucher, pixel tracker, integritas katalog).
- [ ] Menjalankan `bun run format`, `bun run typecheck`, `bun run lint`, `bun test`, dan `bun run build` sampai 100% bersih tanpa warning/error.
- [ ] Commit atomik (`feat(ecommerce): implement Sora Botanica D2C online store`) dan push ke `origin master`.
