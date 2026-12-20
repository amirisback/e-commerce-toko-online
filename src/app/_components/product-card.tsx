"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/app/_hooks/use-cart";
import { CATEGORY_META } from "@/lib/store-data";
import { formatRupiah } from "@/lib/shipping";
import type { Product } from "@/lib/store-types";
import { CheckIcon, ShoppingBagIcon, StarIcon } from "./icons";

interface ProductCardProps {
  product: Product;
  addToCartLabel?: string;
  addedLabel?: string;
}

export function ProductCard({
  product,
  addToCartLabel = "Tambah ke Keranjang",
  addedLabel = "Masuk Keranjang",
}: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const defaultVariant = product.variants[0];
  const minPrice = Math.min(...product.variants.map((v) => v.price));
  const categoryLabel = CATEGORY_META[product.category].label;

  const handleQuickAdd = () => {
    if (!defaultVariant || defaultVariant.stock <= 0) return;
    addItem(product, defaultVariant, 1, { openDrawer: true });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
      <Link
        href={`/produk/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-surface-sage/70"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold tracking-wide text-primary-foreground shadow-xs">
            {product.badge}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="font-medium uppercase tracking-wider text-primary">
            {categoryLabel}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-foreground tabular-nums">
            <StarIcon className="h-3.5 w-3.5 text-amber-500" />
            {product.rating.toFixed(1)}
            <span className="text-muted-foreground">
              ({product.reviewCount})
            </span>
          </span>
        </div>

        <Link
          href={`/produk/${product.slug}`}
          className="mt-2 line-clamp-2 text-base font-semibold leading-snug text-foreground transition-colors hover:text-primary"
        >
          {product.name}
        </Link>

        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {product.tagline}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-foreground tabular-nums">
              {product.variants.length > 1 ? "Mulai " : ""}
              {formatRupiah(minPrice)}
            </span>
            {defaultVariant?.compareAtPrice &&
              defaultVariant.compareAtPrice > minPrice && (
                <span className="text-xs text-muted-foreground line-through tabular-nums">
                  {formatRupiah(defaultVariant.compareAtPrice)}
                </span>
              )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!defaultVariant || defaultVariant.stock <= 0}
            className={`mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              justAdded
                ? "bg-primary text-primary-foreground"
                : "border border-primary/25 bg-surface-sage text-primary hover:bg-primary hover:text-primary-foreground"
            } disabled:opacity-50`}
          >
            {justAdded ? (
              <>
                <CheckIcon className="h-4 w-4" />
                {addedLabel}
              </>
            ) : (
              <>
                <ShoppingBagIcon className="h-3.5 w-3.5" />
                {addToCartLabel}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
