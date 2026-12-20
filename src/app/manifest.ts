import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sora Botanica",
    short_name: "SoraBotanica",
    description:
      "Toko Online Resmi Sora Botanica — Skincare Lokal Alami D2C dengan checkout cepat, hitung ongkir otomatis, dan pesanan 24 jam.",
    start_url: "/",
    display: "standalone",
    background_color: "#f9faf8",
    theme_color: "#166534",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-192x192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
      },
      {
        src: "/icon-512x512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
      },
    ],
  };
}
