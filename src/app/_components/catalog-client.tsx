"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORY_META, PRODUCTS, SKIN_TYPE_LABELS } from "@/lib/store-data";
import type { ProductCategory, SkinType } from "@/lib/store-types";
import { ProductCard } from "./product-card";
import { CloseIcon, FilterIcon, SearchIcon } from "./icons";

export interface CatalogLabels {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  categoryLabel: string;
  skinTypeLabel: string;
  priceRangeLabel: string;
  sortLabel: string;
  allCategories: string;
  allSkinTypes: string;
  allPrices: string;
  priceUnder150: string;
  price150To250: string;
  priceAbove250: string;
  sortBestSeller: string;
  sortRating: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  sortNewest: string;
  showingResults: string;
  emptyTitle: string;
  emptyDescription: string;
  resetFilters: string;
  addToCart: string;
  addedFeedback: string;
}

type PriceRange = "all" | "under150" | "150to250" | "above250";
type SortOption =
  "bestseller" | "rating" | "price-asc" | "price-desc" | "newest";

interface CatalogClientProps {
  labels: CatalogLabels;
  initialQuery: string;
  initialCategory: string;
  initialSkinType: string;
  initialPriceRange: string;
  initialSort: string;
}

const VALID_CATEGORIES = Object.keys(CATEGORY_META) as ProductCategory[];
const VALID_SKIN_TYPES = Object.keys(SKIN_TYPE_LABELS) as SkinType[];
const VALID_PRICES: PriceRange[] = ["all", "under150", "150to250", "above250"];
const VALID_SORTS: SortOption[] = [
  "bestseller",
  "rating",
  "price-asc",
  "price-desc",
  "newest",
];

function getLowestPrice(variants: { price: number }[]): number {
  return Math.min(...variants.map((variant) => variant.price));
}

export function CatalogClient({
  labels,
  initialQuery,
  initialCategory,
  initialSkinType,
  initialPriceRange,
  initialSort,
}: CatalogClientProps) {
  const router = useRouter();

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<string>(
    VALID_CATEGORIES.includes(initialCategory as ProductCategory)
      ? initialCategory
      : "all"
  );
  const [skinType, setSkinType] = useState<string>(
    VALID_SKIN_TYPES.includes(initialSkinType as SkinType)
      ? initialSkinType
      : "all"
  );
  const [priceRange, setPriceRange] = useState<PriceRange>(
    VALID_PRICES.includes(initialPriceRange as PriceRange)
      ? (initialPriceRange as PriceRange)
      : "all"
  );
  const [sortBy, setSortBy] = useState<SortOption>(
    VALID_SORTS.includes(initialSort as SortOption)
      ? (initialSort as SortOption)
      : "bestseller"
  );

  const syncUrl = (next: {
    q?: string;
    kategori?: string;
    kulit?: string;
    harga?: string;
    urut?: string;
  }) => {
    const params = new URLSearchParams();
    const qVal = (next.q ?? query).trim();
    const catVal = next.kategori ?? category;
    const skinVal = next.kulit ?? skinType;
    const priceVal = next.harga ?? priceRange;
    const sortVal = next.urut ?? sortBy;

    if (qVal) params.set("q", qVal);
    if (catVal && catVal !== "all") params.set("kategori", catVal);
    if (skinVal && skinVal !== "all") params.set("kulit", skinVal);
    if (priceVal && priceVal !== "all") params.set("harga", priceVal);
    if (sortVal && sortVal !== "bestseller") params.set("urut", sortVal);

    const qs = params.toString();
    router.replace(qs ? `/produk?${qs}` : "/produk", { scroll: false });
  };

  const filteredProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    const matches = PRODUCTS.filter((product) => {
      if (category !== "all" && product.category !== category) return false;
      if (
        skinType !== "all" &&
        !product.skinTypes.includes(skinType as SkinType)
      ) {
        return false;
      }

      const minPrice = getLowestPrice(product.variants);
      if (priceRange === "under150" && minPrice >= 150000) return false;
      if (
        priceRange === "150to250" &&
        (minPrice < 150000 || minPrice > 250000)
      ) {
        return false;
      }
      if (priceRange === "above250" && minPrice <= 250000) return false;

      if (normalized) {
        const haystack = [
          product.name,
          product.tagline,
          product.description,
          product.category,
          ...product.keyIngredients,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(normalized)) return false;
      }

      return true;
    });

    return [...matches].sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.rating - a.rating || b.reviewCount - a.reviewCount;
        case "price-asc":
          return getLowestPrice(a.variants) - getLowestPrice(b.variants);
        case "price-desc":
          return getLowestPrice(b.variants) - getLowestPrice(a.variants);
        case "newest":
          return Number(b.isNew) - Number(a.isNew) || b.rating - a.rating;
        case "bestseller":
        default:
          return (
            Number(b.isBestSeller) - Number(a.isBestSeller) ||
            b.reviewCount - a.reviewCount
          );
      }
    });
  }, [query, category, skinType, priceRange, sortBy]);

  const hasActiveFilters =
    query.trim() !== "" ||
    category !== "all" ||
    skinType !== "all" ||
    priceRange !== "all" ||
    sortBy !== "bestseller";

  const handleReset = () => {
    setQuery("");
    setCategory("all");
    setSkinType("all");
    setPriceRange("all");
    setSortBy("bestseller");
    router.replace("/produk", { scroll: false });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-border pb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {labels.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {labels.subtitle}
        </p>

        {/* Search + Filter Bar */}
        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                const value = event.target.value;
                setQuery(value);
                syncUrl({ q: value });
              }}
              placeholder={labels.searchPlaceholder}
              aria-label={labels.searchPlaceholder}
              className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="filter-category" className="sr-only">
              {labels.categoryLabel}
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(event) => {
                const value = event.target.value;
                setCategory(value);
                syncUrl({ kategori: value });
              }}
              className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="all">{labels.allCategories}</option>
              {VALID_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_META[cat].label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="filter-skin" className="sr-only">
              {labels.skinTypeLabel}
            </label>
            <select
              id="filter-skin"
              value={skinType}
              onChange={(event) => {
                const value = event.target.value;
                setSkinType(value);
                syncUrl({ kulit: value });
              }}
              className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="all">{labels.allSkinTypes}</option>
              {VALID_SKIN_TYPES.map((type) => (
                <option key={type} value={type}>
                  {SKIN_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="filter-price" className="sr-only">
              {labels.priceRangeLabel}
            </label>
            <select
              id="filter-price"
              value={priceRange}
              onChange={(event) => {
                const value = event.target.value as PriceRange;
                setPriceRange(value);
                syncUrl({ harga: value });
              }}
              className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="all">{labels.allPrices}</option>
              <option value="under150">{labels.priceUnder150}</option>
              <option value="150to250">{labels.price150To250}</option>
              <option value="above250">{labels.priceAbove250}</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="filter-sort" className="sr-only">
              {labels.sortLabel}
            </label>
            <select
              id="filter-sort"
              value={sortBy}
              onChange={(event) => {
                const value = event.target.value as SortOption;
                setSortBy(value);
                syncUrl({ urut: value });
              }}
              className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="bestseller">{labels.sortBestSeller}</option>
              <option value="rating">{labels.sortRating}</option>
              <option value="price-asc">{labels.sortPriceAsc}</option>
              <option value="price-desc">{labels.sortPriceDesc}</option>
              <option value="newest">{labels.sortNewest}</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              syncUrl({ kategori: "all" });
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              category === "all"
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            {labels.allCategories}
          </button>
          {VALID_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                syncUrl({ kategori: cat });
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                category === cat
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {CATEGORY_META[cat].label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <p className="inline-flex items-center gap-1.5 font-medium">
            <FilterIcon className="h-3.5 w-3.5 text-primary" />
            {labels.showingResults.replace(
              "{count}",
              String(filteredProducts.length)
            )}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline cursor-pointer"
            >
              <CloseIcon className="h-3.5 w-3.5" />
              {labels.resetFilters}
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {filteredProducts.length === 0 ? (
        <div className="my-16 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-foreground">
            {labels.emptyTitle}
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {labels.emptyDescription}
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer"
          >
            {labels.resetFilters}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              addToCartLabel={labels.addToCart}
              addedLabel={labels.addedFeedback}
            />
          ))}
        </div>
      )}
    </div>
  );
}
