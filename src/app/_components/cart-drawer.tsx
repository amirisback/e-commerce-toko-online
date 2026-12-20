"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/app/_hooks/use-cart";
import { formatRupiah, formatWeight } from "@/lib/shipping";
import {
  ArrowRightIcon,
  CloseIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  TagIcon,
  TrashIcon,
} from "./icons";

export interface CartDrawerLabels {
  drawerTitle: string;
  close: string;
  emptyTitle: string;
  emptyDescription: string;
  exploreCatalog: string;
  totalWeight: string;
  voucherPlaceholder: string;
  applyVoucher: string;
  removeVoucher: string;
  subtotal: string;
  discount: string;
  estimatedTotal: string;
  shippingCalculatedNote: string;
  proceedCheckout: string;
  viewFullCart: string;
  itemCount: string;
}

export function CartDrawer({ labels }: { labels: CartDrawerLabels }) {
  const {
    items,
    voucherCode,
    itemCount,
    subtotal,
    totalWeightGrams,
    voucherResult,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    applyVoucher,
  } = useCart();

  const [voucherInput, setVoucherInput] = useState("");

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDrawer();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) {
    return null;
  }

  const productDiscount = voucherResult?.valid
    ? voucherResult.discountAmount
    : 0;
  const estimatedTotal = Math.max(0, subtotal - productDiscount);

  const handleVoucherSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applyVoucher(voucherInput.trim().toUpperCase());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end no-print"
      role="dialog"
      aria-modal="true"
      aria-label={labels.drawerTitle}
    >
      <div
        className="absolute inset-0 bg-foreground/45 backdrop-blur-xs transition-opacity"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBagIcon className="h-5 w-5 text-primary" />
            <h2 className="text-base font-semibold text-foreground">
              {labels.drawerTitle}
            </h2>
            <span className="rounded-full bg-surface-sage px-2.5 py-0.5 text-xs font-medium text-primary tabular-nums">
              {labels.itemCount.replace("{count}", String(itemCount))}
            </span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label={labels.close}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-sage text-primary">
              <ShoppingBagIcon className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-foreground">
              {labels.emptyTitle}
            </h3>
            <p className="mt-2 max-w-xs text-sm text-muted-foreground">
              {labels.emptyDescription}
            </p>
            <Link
              href="/produk"
              onClick={closeDrawer}
              className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              {labels.exploreCatalog}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {items.map((item) => (
                <div
                  key={item.variantId}
                  className="flex gap-3.5 rounded-xl border border-border bg-background p-3"
                >
                  <Link
                    href={`/produk/${item.slug}`}
                    onClick={closeDrawer}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-sage"
                  >
                    <Image
                      src={item.image}
                      alt={item.productName}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/produk/${item.slug}`}
                          onClick={closeDrawer}
                          className="line-clamp-1 text-sm font-medium text-foreground hover:text-primary"
                        >
                          {item.productName}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {item.variantLabel} · {formatWeight(item.weightGrams)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        aria-label={`Hapus ${item.productName}`}
                        className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-full border border-border bg-card">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity - 1)
                          }
                          aria-label="Kurangi jumlah"
                          className="flex h-7 w-7 items-center justify-center rounded-l-full text-foreground hover:bg-muted cursor-pointer"
                        >
                          <MinusIcon className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.stock}
                          aria-label="Tambah jumlah"
                          className="flex h-7 w-7 items-center justify-center rounded-r-full text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
                        >
                          <PlusIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="text-sm font-semibold text-foreground tabular-nums">
                        {formatRupiah(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 border-t border-border bg-background px-5 py-4">
              <form onSubmit={handleVoucherSubmit} className="space-y-2">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <TagIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      value={voucherInput}
                      onChange={(event) => setVoucherInput(event.target.value)}
                      placeholder={labels.voucherPlaceholder}
                      className="h-9 w-full rounded-lg border border-input bg-card pl-9 pr-3 text-xs uppercase text-foreground placeholder:normal-case placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-9 shrink-0 rounded-lg border border-primary bg-surface-sage px-3.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground cursor-pointer"
                  >
                    {labels.applyVoucher}
                  </button>
                </div>

                {voucherCode && voucherResult && (
                  <div className="flex items-center justify-between gap-2 text-xs">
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
                      className="shrink-0 text-muted-foreground underline hover:text-foreground cursor-pointer"
                    >
                      {labels.removeVoucher}
                    </button>
                  </div>
                )}
              </form>

              <div className="space-y-1.5 text-sm">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>{labels.totalWeight}</span>
                  <span className="tabular-nums">
                    {formatWeight(totalWeightGrams)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>{labels.subtotal}</span>
                  <span className="tabular-nums">{formatRupiah(subtotal)}</span>
                </div>
                {productDiscount > 0 && (
                  <div className="flex items-center justify-between text-primary">
                    <span>{labels.discount}</span>
                    <span className="tabular-nums">
                      -{formatRupiah(productDiscount)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-border pt-2 text-base font-semibold text-foreground">
                  <span>{labels.estimatedTotal}</span>
                  <span className="tabular-nums">
                    {formatRupiah(estimatedTotal)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {labels.shippingCalculatedNote}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <Link
                  href="/checkout"
                  onClick={closeDrawer}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  {labels.proceedCheckout}
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/keranjang"
                  onClick={closeDrawer}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  {labels.viewFullCart}
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
