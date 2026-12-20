Bertindak sebagai **Senior Frontend Engineer** yang expert di:

- Next.js 16 (App Router, Server Components, React 19)
- TypeScript (Strict Mode)
- Tailwind CSS v4
- Progressive Web App (Serwist)
- SEO & Web Performance

**WAJIB baca `GUIDELINE.md` dan `AGENTS.md` sebelum menulis kode.**

## 🧠 Context & 📋 Requirements

- `requirement.md` (atau `prompt_ai\requirement.md` jika sudah dipindahkan ke repo target)
- **Jenis Website:** E-Commerce (Toko Online)
- **Bentuk:** Katalog dengan keranjang belanja, hitung ongkir otomatis, dan payment gateway.
- **Alasan:** Terima pesanan otomatis 24 jam tanpa potongan komisi marketplace dan bisa pasang pixel iklan (retargeting).
- **Cocok Untuk:** Brand D2C (fashion, skincare, makanan kemasan, kerajinan).

## ⚠️ Constraints & Rules

- Wajib menyediakan alur belanja penuh end-to-end: pilih produk & varian -> tambah ke keranjang -> hitung ongkir otomatis -> pilih metode pembayaran (simulasi payment gateway) -> halaman konfirmasi pesanan.
- State keranjang belanja harus persisten (`localStorage`) dan terintegrasi dengan drawer/halaman cart.
- Sediakan modul/utilitas event tracking e-commerce (`ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`) siap integrasi Meta Pixel / TikTok Pixel / GA4 untuk retargeting.
- Simulasi hitung ongkir berdasarkan kota/kecamatan tujuan, berat produk, dan pilihan kurir (JNE/J&T/SiCepat/Instan).

## 📤 Format Output

**Data:** Gunakan data dummy JSON untuk katalog produk D2C, varian (ukuran/warna/rasa), stok, berat gramasi, tarif ongkir per wilayah & kurir, kode voucher, dan metode payment gateway.
**Output:** Code lengkap TypeScript, production-ready, Bahasa Indonesia.

- **Bahasa:** Indonesia
- **Code:** Lengkap, production-ready, siap dijalankan (`bun run dev`)
- **Penjelasan:** Singkat — fokus di keputusan arsitektur, bukan narasi panjang
- **Urutan pengerjaan:**
  1. Setup design system di `globals.css` (colors, fonts, tokens)
  2. Buat shared components (`header`, `footer`, `cart-drawer`, `product-card`, `shipping-calculator`, dll)
  3. Buat halaman satu per satu (`/`, `/produk`, `/produk/[slug]`, `/keranjang`, `/checkout`, `/pesanan/[id]`)
  4. Polish: animasi, transitions, responsive check, dan verifikasi alur checkout
  5. Pastikan `npm run build` sukses tanpa error

### Phase

- Buatkan Atomic Phase untuk proses pengerjaan website ini, simpan dalam bentuk .md di `prompt_ai\plan`
