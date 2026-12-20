## 🧠 Context

- **Nama Website:** Diserahkan ke AI (sesuai contoh brand D2C: fashion / skincare / makanan kemasan / kerajinan)
- **Jenis Website:** E-Commerce (Toko Online)
- **Bentuk:** Katalog dengan keranjang belanja, hitung ongkir otomatis, dan payment gateway.
- **Alasan:** Terima pesanan otomatis 24 jam tanpa potongan komisi marketplace dan bisa pasang pixel iklan (retargeting).
- **Cocok Untuk:** Brand D2C (fashion, skincare, makanan kemasan, kerajinan).
- **Objective:** Membangun website E-Commerce (Toko Online) D2C lengkap dengan katalog produk, keranjang belanja persisten, kalkulasi ongkir otomatis, simulasi payment gateway, dan tracking pixel iklan untuk menerima pesanan otomatis 24 jam.
- **Project Base:** Repository ini (`Init-nextjs-app`) — sudah ter-setup dengan Next.js 16, Tailwind CSS v4, TypeScript strict, Serwist PWA
- **Target Audience:** Konsumen langsung (D2C) yang terbiasa belanja online mandiri via mobile maupun desktop.
- **Tujuan Bisnis:** Menerima pesanan otomatis 24 jam tanpa potongan komisi marketplace, memiliki data pelanggan sendiri, dan mendukung pemasangan pixel iklan untuk retargeting.

## 📋 Requirements

### Halaman yang dibutuhkan

1. **Homepage** (`/`) — Hero promo koleksi/produk unggulan, kategori utama, best seller, ulasan pelanggan, dan keunggulan brand D2C.
2. **Katalog Produk** (`/produk`) — Daftar produk dengan filter kategori, harga, rating, pengurutan, dan pencarian.
3. **Detail Produk** (`/produk/[slug]`) — Galeri foto, pilihan varian, indikator stok, deskripsi, estimasi ongkir cepat, ulasan, dan tombol "Tambah ke Keranjang" / "Beli Sekarang".
4. **Keranjang Belanja** (`/keranjang` + Slide-over Drawer) — Kelola item, ubah jumlah, input kode voucher diskon, dan ringkasan subtotal.
5. **Checkout & Pembayaran** (`/checkout`) — Form alamat pengiriman, hitung ongkir otomatis berdasarkan wilayah & berat, pilihan metode payment gateway (QRIS, Virtual Account, E-Wallet, Kartu Kredit — simulasi), dan tombol bayar.
6. **Status & Konfirmasi Pesanan** (`/pesanan/[id]`) — Ringkasan invoice, instruksi pembayaran / status lunas simulasi, dan pelacakan status pesanan.

### Fitur Utama
- [ ] Katalog produk dengan filter, sorting, dan pencarian
- [ ] Keranjang belanja persisten (`localStorage`) dengan badge jumlah item di header
- [ ] Perhitungan ongkir otomatis berdasarkan tujuan, berat total, dan pilihan layanan kurir
- [ ] Kode promo/voucher & perhitungan total otomatis
- [ ] Simulasi checkout & pilihan metode payment gateway (QRIS, VA, E-Wallet)
- [ ] Event tracker siap pasang Pixel Iklan (`ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`)

### Desain & UI

- **Style:** Modern D2C Storefront — Serahkan ke AI sesuaikan dengan Thema Website
- **Color Palette:** Visual kuat menonjolkan foto produk & tombol checkout — Serahkan ke AI sesuaikan dengan Thema Website
- **Typography:** Gunakan Geist (sudah setup) atau font lain dari Google Fonts
- **Layout:** Mobile-first, responsive
- **Dark Mode:** Wajib support

### Referensi Web
- Storefront brand D2C modern dengan checkout ringkas, cart drawer responsif, dan pengalaman belanja cepat di mobile.
