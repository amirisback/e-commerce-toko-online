import type { MetadataRoute } from "next";
import { seoConfig } from "@/lib/seo";
import { PRODUCTS } from "@/lib/store-data";

const staticRoutes = ["", "/produk", "/keranjang", "/checkout"];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${seoConfig.siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/produk" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/produk" ? 0.9 : 0.7,
  }));

  const productEntries: MetadataRoute.Sitemap = PRODUCTS.map((product) => ({
    url: `${seoConfig.siteUrl}/produk/${product.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [...baseEntries, ...productEntries];
}
