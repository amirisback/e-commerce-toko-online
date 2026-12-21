import Image from "next/image";
import Link from "next/link";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generateWebsiteJsonLd } from "@/lib/seo";
import {
  CATEGORY_META,
  PRODUCTS,
  SKIN_TYPE_LABELS,
  getBestSellerProducts,
} from "@/lib/store-data";
import type { ProductCategory } from "@/lib/store-types";
import { ProductCard } from "./_components/product-card";
import { VoucherBanner } from "./_components/voucher-banner";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  RecycleIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  TruckIcon,
} from "./_components/icons";

const CATEGORY_ORDER: ProductCategory[] = [
  "serum",
  "moisturizer",
  "sunscreen",
  "cleanser",
  "toner",
  "bundle",
];

export default async function Home() {
  const { locale, dict } = await getCurrentDictionary();
  const websiteJsonLd = generateWebsiteJsonLd(locale);
  const bestSellers = getBestSellerProducts();
  const curatedReviews = PRODUCTS.flatMap((product) =>
    product.reviews.map((review) => ({
      ...review,
      productName: product.name,
      productSlug: product.slug,
    }))
  ).slice(0, 3);

  const d2cPillars = [
    {
      icon: SparklesIcon,
      title: "Batch Produksi Paling Segar",
      description:
        "Produk dikirim langsung dari gudang berpendingin studio formulasi tanpa transit berbulan-bulan di perantara.",
    },
    {
      icon: ShieldCheckIcon,
      title: "Harga Jujur Tanpa Komisi",
      description:
        "Lebih hemat hingga 18% dibanding kanal pihak ketiga karena tidak ada markup komisi marketplace.",
    },
    {
      icon: ClockIcon,
      title: "Pesanan Otomatis 24 Jam",
      description:
        "Hitung ongkir otomatis, apply voucher SORA15, dan konfirmasi pembayaran instan kapan saja.",
    },
    {
      icon: RecycleIcon,
      title: "Kemasan FSC Ramah Bumi",
      description:
        "Setiap paket dibungkus honeycomb paper tanpa plastik bubble wrap berlebih dan botol kaca dapat didaur ulang.",
    },
  ];

  return (
    <main className="flex-1 bg-background text-foreground">
      {/* JSON-LD Structured Data — WebSite */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd),
        }}
      />

      {/* Hero Section */}
      <section className="border-b border-border bg-gradient-to-b from-surface-sage/75 via-background to-background">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-surface-sage px-3.5 py-1.5 text-xs font-semibold text-primary">
              <SparklesIcon className="h-3.5 w-3.5" />
              Toko Resmi D2C · Tersertifikasi BPOM
            </span>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-[1.12]">
              {dict.home.title}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {dict.home.subtitle}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/produk"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                {dict.home.deployNow}
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <a
                href="#best-sellers"
                className="inline-flex h-12 items-center justify-center rounded-full border border-border bg-card px-7 text-sm font-semibold text-foreground transition-colors hover:bg-surface-sand"
              >
                {dict.home.documentation}
              </a>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6 text-xs sm:text-sm">
              <div>
                <p className="text-lg font-bold text-foreground tabular-nums sm:text-2xl">
                  4.9/5
                </p>
                <p className="text-muted-foreground">Rating Pelanggan</p>
              </div>
              <div>
                <p className="text-lg font-bold text-foreground tabular-nums sm:text-2xl">
                  100%
                </p>
                <p className="text-muted-foreground">BPOM &amp; Vegan</p>
              </div>
              <div>
                <p className="text-lg font-bold text-foreground tabular-nums sm:text-2xl">
                  24 Jam
                </p>
                <p className="text-muted-foreground">Order Otomatis</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-border bg-surface-sage p-2 shadow-sm">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-surface-sand/50">
                <Image
                  src="/images/hero-botanica.webp"
                  alt="Koleksi Skincare Alami Sora Botanica"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-background/90 px-4 py-3 backdrop-blur-md">
                <div className="flex items-center gap-2.5">
                  <TruckIcon className="h-5 w-5 text-primary" />
                  <div className="text-xs">
                    <p className="font-semibold text-foreground">
                      Gratis Ongkir s/d Rp 30.000
                    </p>
                    <p className="text-muted-foreground">
                      Pakai kode{" "}
                      <span className="font-mono font-semibold text-primary">
                        ONGKIRGRATIS
                      </span>
                    </p>
                  </div>
                </div>
                <Link
                  href="/produk/daily-barrier-ritual-set"
                  className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Lihat Ritual Set →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {dict.home.categoriesTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
              {dict.home.categoriesSubtitle}
            </p>
          </div>
          <Link
            href="/produk"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            {dict.home.viewAllCatalog}
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORY_ORDER.map((category) => {
            const meta = CATEGORY_META[category];
            return (
              <Link
                key={category}
                href={`/produk?kategori=${category}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div className="relative aspect-square overflow-hidden bg-surface-sage/70">
                  <Image
                    src={meta.image}
                    alt={meta.label}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3 text-center">
                  <h3 className="text-sm font-semibold text-foreground group-hover:text-primary">
                    {meta.label}
                  </h3>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Best Sellers Section */}
      <section
        id="best-sellers"
        className="border-y border-border bg-surface-sand/40"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {dict.home.bestSellersTitle}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
                {dict.home.bestSellersSubtitle}
              </p>
            </div>
            <Link
              href="/produk"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              {dict.home.viewAllCatalog}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestSellers.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                addToCartLabel={dict.catalog.addToCart}
                addedLabel={dict.catalog.addedFeedback}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Why Buy Direct D2C */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {dict.home.whyD2cTitle}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            {dict.home.whyD2cSubtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {d2cPillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/30"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-surface-sage text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-foreground">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Voucher Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <VoucherBanner
          title={dict.home.voucherBannerTitle}
          description={dict.home.voucherBannerDesc}
          copyLabel={dict.home.copyCode}
          copiedLabel={dict.home.voucherCopied}
        />
      </section>

      {/* Verified Customer Reviews */}
      <section className="border-t border-border bg-surface-sage/35">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {dict.home.reviewsTitle}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              {dict.home.reviewsSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {curatedReviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6"
              >
                <div>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <StarIcon key={idx} className="h-4 w-4" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-foreground">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-6 border-t border-border pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      {review.author}
                    </p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                      <CheckCircleIcon className="h-3.5 w-3.5" />
                      {dict.product.verifiedBuyer}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {review.city} · Kulit {SKIN_TYPE_LABELS[review.skinType]}
                  </p>
                  <Link
                    href={`/produk/${review.productSlug}`}
                    className="mt-2 inline-block text-xs font-medium text-primary hover:underline"
                  >
                    {review.productName}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
