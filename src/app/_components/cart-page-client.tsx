"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/app/_hooks/use-cart";
import { VOUCHERS } from "@/lib/store-data";
import { formatRupiah, formatWeight } from "@/lib/shipping";
import {
  ArrowRightIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  TagIcon,
  TrashIcon,
} from "./icons";

export interface CartPageLabels {
  title: string;
  emptyTitle: string;
  emptyDescription: string;
  exploreCatalog: string;
  itemCount: string;
  totalWeight: string;
  voucherLabel: string;
  voucherPlaceholder: string;
  applyVoucher: string;
  removeVoucher: string;
  subtotal: string;
  discount: string;
  estimatedTotal: string;
  shippingCalculatedNote: string;
  proceedCheckout: string;
  clearCart: string;
  continueShopping: string;
}

export function CartPageClient({ labels }: { labels: CartPageLabels }) {
  const {
    items,
    voucherCode,
    itemCount,
    subtotal,
    totalWeightGrams,
    chargeableWeightKg,
    voucherResult,
    updateQuantity,
    removeItem,
    applyVoucher,
    clear,
  } = useCart();

  const [voucherInput, setVoucherInput] = useState(voucherCode ?? "");

  const productDiscount = voucherResult?.valid
    ? voucherResult.discountAmount
    : 0;
  const estimatedTotal = Math.max(0, subtotal - productDiscount);

  const handleVoucherSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applyVoucher(voucherInput.trim().toUpperCase());
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-sage text-primary">
          <ShoppingBagIcon className="h-9 w-9" />
        </div>
        <h1 className="mt-6 text-2xl font-semibold text-foreground sm:text-3xl">
          {labels.emptyTitle}
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          {labels.emptyDescription}
        </p>
        <Link
          href="/produk"
          className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-8 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          {labels.exploreCatalog}
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            {labels.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {labels.itemCount.replace("{count}", String(itemCount))} ·{" "}
            {labels.totalWeight}: {formatWeight(totalWeightGrams)} (
            {chargeableWeightKg} kg tertagih)
          </p>
        </div>

        <button
          type="button"
          onClick={clear}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-destructive cursor-pointer"
        >
          <TrashIcon className="h-4 w-4" />
          {labels.clearCart}
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Item List */}
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <article
              key={item.variantId}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center"
            >
              <Link
                href={`/produk/${item.slug}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface-sage/70"
              >
                <Image
                  src={item.image}
                  alt={item.productName}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/produk/${item.slug}`}
                      className="text-base font-semibold text-foreground hover:text-primary"
                    >
                      {item.productName}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.variantLabel} · {formatWeight(item.weightGrams)} ·
                      SKU: <span className="font-mono">{item.sku}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.variantId)}
                    aria-label={`Hapus ${item.productName}`}
                    className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="inline-flex items-center rounded-full border border-border bg-background">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.variantId, item.quantity - 1)
                      }
                      aria-label="Kurangi jumlah"
                      className="flex h-9 w-9 items-center justify-center rounded-l-full text-foreground hover:bg-muted cursor-pointer"
                    >
                      <MinusIcon className="h-4 w-4" />
                    </button>
                    <span className="min-w-9 text-center text-sm font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.variantId, item.quantity + 1)
                      }
                      disabled={item.quantity >= item.stock}
                      aria-label="Tambah jumlah"
                      className="flex h-9 w-9 items-center justify-center rounded-r-full text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
                    >
                      <PlusIcon className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {formatRupiah(item.price)} / item
                    </p>
                    <p className="text-base font-bold text-foreground tabular-nums">
                      {formatRupiah(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}

          <Link
            href="/produk"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            ← {labels.continueShopping}
          </Link>
        </div>

        {/* Summary & Voucher */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 space-y-5 rounded-3xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-lg font-semibold text-foreground">
              Ringkasan Belanja
            </h2>

            <form onSubmit={handleVoucherSubmit} className="space-y-2.5">
              <label
                htmlFor="cart-voucher-input"
                className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                {labels.voucherLabel}
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <TagIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="cart-voucher-input"
                    type="text"
                    value={voucherInput}
                    onChange={(event) => setVoucherInput(event.target.value)}
                    placeholder={labels.voucherPlaceholder}
                    className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm uppercase text-foreground placeholder:normal-case placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 shrink-0 rounded-xl bg-surface-sage px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground cursor-pointer"
                >
                  {labels.applyVoucher}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {VOUCHERS.map((voucher) => (
                  <button
                    key={voucher.code}
                    type="button"
                    onClick={() => {
                      setVoucherInput(voucher.code);
                      applyVoucher(voucher.code);
                    }}
                    className={`rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                      voucherCode === voucher.code
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-primary hover:border-primary/50"
                    }`}
                  >
                    {voucher.code}
                  </button>
                ))}
              </div>

              {voucherCode && voucherResult && (
                <div className="flex items-start justify-between gap-2 rounded-xl bg-surface-sage/60 p-3 text-xs">
                  <p
                    className={
                      voucherResult.valid
                        ? "font-medium text-primary"
                        : "font-medium text-destructive"
                    }
                  >
                    {voucherResult.message}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      applyVoucher(null);
                      setVoucherInput("");
                    }}
                    className="shrink-0 font-semibold text-muted-foreground underline hover:text-foreground cursor-pointer"
                  >
                    {labels.removeVoucher}
                  </button>
                </div>
              )}
            </form>

            <div className="space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>{labels.totalWeight}</span>
                <span className="tabular-nums">
                  {formatWeight(totalWeightGrams)} ({chargeableWeightKg} kg)
                </span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>{labels.subtotal}</span>
                <span className="tabular-nums">{formatRupiah(subtotal)}</span>
              </div>
              {productDiscount > 0 && (
                <div className="flex items-center justify-between font-medium text-primary">
                  <span>{labels.discount}</span>
                  <span className="tabular-nums">
                    -{formatRupiah(productDiscount)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-border pt-3 text-base font-bold text-foreground">
                <span>{labels.estimatedTotal}</span>
                <span className="tabular-nums">
                  {formatRupiah(estimatedTotal)}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {labels.shippingCalculatedNote}
              </p>
            </div>

            <Link
              href="/checkout"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              {labels.proceedCheckout}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
