import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo, seoConfig } from "@/lib/seo";
import {
  PRODUCTS,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/store-data";
import { ProductDetailClient } from "@/app/_components/product-detail-client";
import { ProductCard } from "@/app/_components/product-card";

export function generateStaticParams(): { slug: string }[] {
  return PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const [{ locale }, { slug }] = await Promise.all([
    getCurrentDictionary(),
    params,
  ]);
  const product = getProductBySlug(slug);

  if (!product) {
    return generatePageSeo({
      title: "Produk Tidak Ditemukan",
      description: "Produk yang Anda cari tidak tersedia di Sora Botanica.",
      locale,
      pathname: `/produk/${slug}`,
      noIndex: true,
    });
  }

  return generatePageSeo({
    title: product.name,
    description: product.tagline,
    locale,
    pathname: `/produk/${product.slug}`,
    images: [`${seoConfig.siteUrl}${product.image}`],
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ dict }, { slug }] = await Promise.all([
    getCurrentDictionary(),
    params,
  ]);

  const product = getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const related = getRelatedProducts(product.slug, 4);
  const lowPrice = Math.min(...product.variants.map((v) => v.price));
  const highPrice = Math.max(...product.variants.map((v) => v.price));

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: [`${seoConfig.siteUrl}${product.image}`],
    sku: product.variants[0].sku,
    brand: {
      "@type": "Brand",
      name: "Sora Botanica",
    },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "IDR",
      lowPrice,
      highPrice,
      offerCount: product.variants.length,
      availability: "https://schema.org/InStock",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
  };

  return (
    <main className="flex-1 bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd),
        }}
      />

      <ProductDetailClient
        product={product}
        labels={{
          home: dict.nav.home,
          catalog: dict.nav.catalog,
          selectVariant: dict.product.selectVariant,
          stockAvailable: dict.product.stockAvailable,
          stockLow: dict.product.stockLow,
          stockEmpty: dict.product.stockEmpty,
          weightLabel: dict.product.weightLabel,
          bpomLabel: dict.product.bpomLabel,
          skinTypeLabel: dict.product.skinTypeLabel,
          quantityLabel: dict.product.quantityLabel,
          addToCart: dict.product.addToCart,
          buyNow: dict.product.buyNow,
          keyIngredients: dict.product.keyIngredients,
          howToUse: dict.product.howToUse,
          shippingEstimate: dict.product.shippingEstimate,
          reviewsHeading: dict.product.reviewsHeading,
          verifiedBuyer: dict.product.verifiedBuyer,
        }}
      />

      {/* Related Products */}
      <section className="mt-8 border-t border-border bg-surface-sand/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            {dict.product.relatedHeading}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                addToCartLabel={dict.catalog.addToCart}
                addedLabel={dict.catalog.addedFeedback}
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
