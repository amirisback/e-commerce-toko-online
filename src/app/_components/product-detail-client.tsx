"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/app/_hooks/use-cart";
import { CATEGORY_META, SKIN_TYPE_LABELS } from "@/lib/store-data";
import { formatRupiah, formatWeight } from "@/lib/shipping";
import { trackPixelEvent } from "@/lib/pixel-tracker";
import type { Product } from "@/lib/store-types";
import { ShippingCalculator } from "./shipping-calculator";
import {
  CheckCircleIcon,
  CheckIcon,
  ChevronRightIcon,
  MinusIcon,
  PackageIcon,
  PlusIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  StarIcon,
} from "./icons";

export interface ProductDetailLabels {
  home: string;
  catalog: string;
  selectVariant: string;
  stockAvailable: string;
  stockLow: string;
  stockEmpty: string;
  weightLabel: string;
  bpomLabel: string;
  skinTypeLabel: string;
  quantityLabel: string;
  addToCart: string;
  buyNow: string;
  keyIngredients: string;
  howToUse: string;
  shippingEstimate: string;
  reviewsHeading: string;
  verifiedBuyer: string;
}

interface ProductDetailClientProps {
  product: Product;
  labels: ProductDetailLabels;
}

export function ProductDetailClient({
  product,
  labels,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addItem } = useCart();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0].id
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const trackedSlugRef = useRef<string | null>(null);

  const selectedVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    product.variants[0];

  const activeImage = product.gallery[activeImageIndex] ?? product.image;
  const categoryLabel = CATEGORY_META[product.category].label;

  useEffect(() => {
    if (trackedSlugRef.current === product.slug) return;
    trackedSlugRef.current = product.slug;

    trackPixelEvent("ViewContent", {
      currency: "IDR",
      value: product.variants[0].price,
      content_type: "product",
      content_ids: [product.variants[0].sku],
      contents: [
        {
          item_id: product.variants[0].sku,
          item_name: product.name,
          variant: product.variants[0].label,
          price: product.variants[0].price,
          quantity: 1,
        },
      ],
    });
  }, [product]);

  const handleVariantChange = (variantId: string) => {
    setSelectedVariantId(variantId);
    const nextVariant = product.variants.find((v) => v.id === variantId);
    if (nextVariant && quantity > nextVariant.stock) {
      setQuantity(Math.max(1, nextVariant.stock));
    }
  };

  const handleAddToCart = () => {
    if (selectedVariant.stock <= 0) return;
    addItem(product, selectedVariant, quantity, { openDrawer: true });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleBuyNow = () => {
    if (selectedVariant.stock <= 0) return;
    addItem(product, selectedVariant, quantity, { openDrawer: false });
    router.push("/checkout");
  };

  const discountPercent =
    selectedVariant.compareAtPrice &&
    selectedVariant.compareAtPrice > selectedVariant.price
      ? Math.round(
          ((selectedVariant.compareAtPrice - selectedVariant.price) /
            selectedVariant.compareAtPrice) *
            100
        )
      : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/" className="hover:text-primary">
          {labels.home}
        </Link>
        <ChevronRightIcon className="h-3.5 w-3.5" />
        <Link href="/produk" className="hover:text-primary">
          {labels.catalog}
        </Link>
        <ChevronRightIcon className="h-3.5 w-3.5" />
        <Link
          href={`/produk?kategori=${product.category}`}
          className="hover:text-primary"
        >
          {categoryLabel}
        </Link>
        <ChevronRightIcon className="h-3.5 w-3.5" />
        <span className="font-medium text-foreground">{product.name}</span>
      </nav>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-6">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-border bg-surface-sage/70">
            <Image
              src={activeImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            {product.badge && (
              <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                {product.badge}
              </span>
            )}
          </div>

          {product.gallery.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {product.gallery.map((imgSrc, index) => (
                <button
                  key={`${imgSrc}-${index}`}
                  type="button"
                  onClick={() => setActiveImageIndex(index)}
                  aria-label={`Lihat foto ${index + 1}`}
                  className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-surface-sage/60 transition-colors cursor-pointer ${
                    activeImageIndex === index
                      ? "border-primary"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <Image
                    src={imgSrc}
                    alt={`${product.name} ${index + 1}`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Purchase Controls */}
        <div className="space-y-6 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-semibold uppercase tracking-wider text-primary">
                {categoryLabel}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-foreground tabular-nums">
                <StarIcon className="h-3.5 w-3.5 text-amber-500" />
                {product.rating.toFixed(1)} ({product.reviewCount} ulasan)
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-sage px-2.5 py-0.5 font-medium text-primary">
                <ShieldCheckIcon className="h-3.5 w-3.5" />
                {labels.bpomLabel}: {product.bpomNumber}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {product.name}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              {product.tagline}
            </p>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold text-foreground tabular-nums">
                {formatRupiah(selectedVariant.price)}
              </span>
              {selectedVariant.compareAtPrice && (
                <span className="text-base text-muted-foreground line-through tabular-nums">
                  {formatRupiah(selectedVariant.compareAtPrice)}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  Hemat {discountPercent}%
                </span>
              )}
            </div>
          </div>

          {/* Variant Selector */}
          <div className="space-y-3 border-t border-border pt-5">
            <p className="text-sm font-semibold text-foreground">
              {labels.selectVariant}
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {product.variants.map((variant) => {
                const isSelected = variant.id === selectedVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => handleVariantChange(variant.id)}
                    className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "border-primary bg-surface-sage ring-1 ring-primary"
                        : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <p className="text-sm font-semibold text-foreground">
                      {variant.size}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {variant.label}
                    </p>
                    <p className="mt-1.5 text-xs font-semibold text-primary tabular-nums">
                      {formatRupiah(variant.price)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stock & Weight Indicators */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold ${
                selectedVariant.stock <= 0
                  ? "bg-destructive/10 text-destructive"
                  : selectedVariant.stock <= 15
                    ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                    : "bg-surface-sage text-primary"
              }`}
            >
              <CheckCircleIcon className="h-3.5 w-3.5" />
              {selectedVariant.stock <= 0
                ? labels.stockEmpty
                : selectedVariant.stock <= 15
                  ? labels.stockLow.replace(
                      "{count}",
                      String(selectedVariant.stock)
                    )
                  : labels.stockAvailable.replace(
                      "{count}",
                      String(selectedVariant.stock)
                    )}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-medium text-foreground tabular-nums">
              <PackageIcon className="h-3.5 w-3.5 text-primary" />
              {labels.weightLabel}: {formatWeight(selectedVariant.weightGrams)}
            </span>

            <span className="text-muted-foreground">
              SKU: <span className="font-mono">{selectedVariant.sku}</span>
            </span>
          </div>

          {/* Quantity + CTAs */}
          <div className="space-y-3 border-t border-border pt-5">
            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold text-foreground">
                {labels.quantityLabel}
              </span>
              <div className="inline-flex items-center rounded-full border border-border bg-card">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="flex h-10 w-10 items-center justify-center rounded-l-full text-foreground hover:bg-muted cursor-pointer"
                >
                  <MinusIcon className="h-4 w-4" />
                </button>
                <span className="min-w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(selectedVariant.stock, q + 1))
                  }
                  disabled={quantity >= selectedVariant.stock}
                  aria-label="Tambah jumlah"
                  className="flex h-10 w-10 items-center justify-center rounded-r-full text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
                >
                  <PlusIcon className="h-4 w-4" />
                </button>
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">
                Total:{" "}
                <strong className="text-foreground">
                  {formatRupiah(selectedVariant.price * quantity)}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={selectedVariant.stock <= 0}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <CheckIcon className="h-4 w-4" />
                    Ditambahkan!
                  </>
                ) : (
                  <>
                    <ShoppingBagIcon className="h-4 w-4" />
                    {labels.addToCart}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={selectedVariant.stock <= 0}
                className="inline-flex h-12 items-center justify-center rounded-full border-2 border-primary bg-surface-sage px-6 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-50 cursor-pointer"
              >
                {labels.buyNow}
              </button>
            </div>
          </div>

          {/* Skin Types */}
          <div className="space-y-2 border-t border-border pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {labels.skinTypeLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {product.skinTypes.map((type) => (
                <span
                  key={type}
                  className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground"
                >
                  {SKIN_TYPE_LABELS[type]}
                </span>
              ))}
            </div>
          </div>

          {/* Quick Shipping Estimator */}
          <ShippingCalculator
            weightGrams={selectedVariant.weightGrams * quantity}
            title={labels.shippingEstimate}
          />
        </div>
      </div>

      {/* Product Details & Ingredients */}
      <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-3xl border border-border bg-card p-6 sm:p-8 lg:col-span-7">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              Tentang Formula Ini
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {product.description}
            </p>
          </div>

          <div className="border-t border-border pt-6">
            <h3 className="text-base font-semibold text-foreground">
              {labels.keyIngredients}
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {product.keyIngredients.map((ingredient) => (
                <li
                  key={ingredient}
                  className="flex items-start gap-2 rounded-xl bg-surface-sage/60 p-3 text-sm text-foreground"
                >
                  <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{ingredient}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-border pt-6">
            <h3 className="text-base font-semibold text-foreground">
              {labels.howToUse}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {product.howToUse}
            </p>
          </div>
        </div>

        {/* Reviews */}
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-semibold text-foreground">
              {labels.reviewsHeading}
            </h2>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-foreground tabular-nums">
              <StarIcon className="h-4 w-4 text-amber-500" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {product.reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-border bg-background p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <StarIcon key={idx} className="h-3.5 w-3.5" />
                    ))}
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {review.date}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-foreground">
                  {review.comment}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    <strong className="text-foreground">{review.author}</strong>{" "}
                    · {review.city} ({SKIN_TYPE_LABELS[review.skinType]})
                  </span>
                  {review.verified && (
                    <span className="inline-flex items-center gap-1 font-medium text-primary">
                      <CheckCircleIcon className="h-3 w-3" />
                      {labels.verifiedBuyer}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
