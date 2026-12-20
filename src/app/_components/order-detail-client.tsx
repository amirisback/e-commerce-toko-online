"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getOrderById, updateOrderStatus } from "@/lib/order-storage";
import {
  getRecordedPixelEvents,
  type RecordedPixelEvent,
} from "@/lib/pixel-tracker";
import { formatRupiah, formatWeight } from "@/lib/shipping";
import type { OrderRecord, OrderStatus } from "@/lib/store-types";
import {
  ActivityIcon,
  CheckCircleIcon,
  CheckIcon,
  CopyIcon,
  PackageIcon,
  PrinterIcon,
  ShieldCheckIcon,
  TruckIcon,
} from "./icons";

export interface OrderDetailLabels {
  title: string;
  invoiceNumber: string;
  orderDate: string;
  statusPending: string;
  statusPaid: string;
  statusProcessing: string;
  statusShipped: string;
  statusDelivered: string;
  simulatePaid: string;
  simulateNextStep: string;
  printInvoice: string;
  paymentInstruction: string;
  shippingDetails: string;
  itemsOrdered: string;
  trackerHeading: string;
  pixelLogHeading: string;
  notFoundTitle: string;
  notFoundDesc: string;
  backToShop: string;
}

const STATUS_SEQUENCE: OrderStatus[] = [
  "pending_payment",
  "paid",
  "processing",
  "shipped",
  "delivered",
];

export function OrderDetailClient({
  orderId,
  labels,
}: {
  orderId: string;
  labels: OrderDetailLabels;
}) {
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [pixelEvents, setPixelEvents] = useState<RecordedPixelEvent[]>([]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const found = getOrderById(orderId) ?? null;
      setOrder(found);
      setPixelEvents(getRecordedPixelEvents());
      setLoaded(true);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [orderId]);

  const statusLabels: Record<OrderStatus, string> = {
    pending_payment: labels.statusPending,
    paid: labels.statusPaid,
    processing: labels.statusProcessing,
    shipped: labels.statusShipped,
    delivered: labels.statusDelivered,
  };

  const handleSimulatePaid = () => {
    const updated = updateOrderStatus(orderId, "paid");
    if (updated) {
      setOrder(updated);
    }
  };

  const handleSimulateNext = () => {
    if (!order) return;
    const currentIndex = STATUS_SEQUENCE.indexOf(order.status);
    const nextStatus = STATUS_SEQUENCE[currentIndex + 1];
    if (!nextStatus) return;
    const updated = updateOrderStatus(orderId, nextStatus);
    if (updated) {
      setOrder(updated);
    }
  };

  const handleCopyAccount = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Fallback gracefully
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  if (!loaded) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <div className="space-y-4">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-muted" />
          <div className="h-44 w-full animate-pulse rounded-3xl bg-muted" />
          <div className="h-64 w-full animate-pulse rounded-3xl bg-muted" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-sand text-muted-foreground">
          <PackageIcon className="h-9 w-9" />
        </div>
        <h1 className="mt-6 text-2xl font-semibold text-foreground">
          {labels.notFoundTitle}
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {labels.notFoundDesc}
        </p>
        <Link
          href="/produk"
          className="mt-8 inline-flex h-11 items-center justify-center rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          {labels.backToShop}
        </Link>
      </div>
    );
  }

  const currentStepIndex = STATUS_SEQUENCE.indexOf(order.status);
  const canAdvance =
    currentStepIndex >= 1 && currentStepIndex < STATUS_SEQUENCE.length - 1;
  const formattedDate = new Date(order.createdAt).toLocaleString("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Actions */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              order.status === "pending_payment"
                ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                : "bg-surface-sage text-primary"
            }`}
          >
            <CheckCircleIcon className="h-3.5 w-3.5" />
            {statusLabels[order.status]}
          </span>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
            {labels.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {labels.invoiceNumber}:{" "}
            <strong className="font-mono text-foreground">{order.id}</strong> ·{" "}
            {labels.orderDate}: {formattedDate}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted cursor-pointer"
          >
            <PrinterIcon className="h-4 w-4" />
            {labels.printInvoice}
          </button>

          {order.status === "pending_payment" && (
            <button
              type="button"
              onClick={handleSimulatePaid}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer"
            >
              <ShieldCheckIcon className="h-4 w-4" />
              {labels.simulatePaid}
            </button>
          )}

          {canAdvance && (
            <button
              type="button"
              onClick={handleSimulateNext}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer"
            >
              <TruckIcon className="h-4 w-4" />
              {labels.simulateNextStep}
            </button>
          )}
        </div>
      </div>

      {/* Status Tracker */}
      <section className="mt-8 rounded-3xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-foreground">
            {labels.trackerHeading}
          </h2>
          <span className="font-mono text-xs text-muted-foreground">
            Resi:{" "}
            <strong className="text-foreground">{order.trackingNumber}</strong>
          </span>
        </div>

        <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-5">
          {STATUS_SEQUENCE.map((step, index) => {
            const done = index <= currentStepIndex;
            const current = index === currentStepIndex;
            return (
              <li
                key={step}
                className={`flex items-center gap-3 rounded-2xl border p-3 sm:flex-col sm:text-center ${
                  current
                    ? "border-primary bg-surface-sage"
                    : done
                      ? "border-primary/30 bg-surface-sage/40"
                      : "border-border bg-background"
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    done
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {done ? <CheckIcon className="h-4 w-4" /> : index + 1}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    done ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {statusLabels[step]}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Main Invoice Body */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Payment Instructions */}
          <section className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-base font-semibold text-foreground">
              {labels.paymentInstruction}
            </h2>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface-sage/70 p-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {order.payment.name}
                </p>
                <p className="mt-1 font-mono text-lg font-bold text-primary">
                  {order.payment.accountCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyAccount(order.payment.accountCode)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-primary/30 bg-card px-3.5 text-xs font-semibold text-primary hover:bg-primary hover:text-primary-foreground cursor-pointer no-print"
              >
                {copiedCode ? (
                  <>
                    <CheckIcon className="h-3.5 w-3.5" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <CopyIcon className="h-3.5 w-3.5" />
                    Salin Kode
                  </>
                )}
              </button>
            </div>
            <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-muted-foreground">
              {order.payment.instructions.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </section>

          {/* Items Ordered */}
          <section className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-base font-semibold text-foreground">
              {labels.itemsOrdered}
            </h2>
            <ul className="mt-4 divide-y divide-border">
              {order.items.map((item) => (
                <li key={item.variantId} className="flex gap-3.5 py-3.5">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-sage">
                    <Image
                      src={item.image}
                      alt={item.productName}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground">
                      {item.productName}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.variantLabel} · {item.quantity} ×{" "}
                      {formatRupiah(item.price)}
                    </p>
                    <p className="text-[11px] text-muted-foreground font-mono">
                      SKU: {item.sku}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-foreground tabular-nums">
                    {formatRupiah(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Column: Shipping + Totals */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-base font-semibold text-foreground">
              {labels.shippingDetails}
            </h2>
            <div className="mt-4 space-y-2 text-sm">
              <p className="font-semibold text-foreground">
                {order.customer.fullName}
              </p>
              <p className="text-muted-foreground">
                {order.customer.phone} · {order.customer.email}
              </p>
              <p className="leading-relaxed text-muted-foreground">
                {order.customer.address}, {order.customer.cityName},{" "}
                {order.customer.province} {order.customer.postalCode}
              </p>
              {order.customer.notes && (
                <p className="rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
                  Catatan: {order.customer.notes}
                </p>
              )}
              <div className="border-t border-border pt-3 text-xs text-muted-foreground">
                <p>
                  Kurir:{" "}
                  <strong className="text-foreground">
                    {order.courier.serviceName}
                  </strong>{" "}
                  ({order.courier.etaDays})
                </p>
                <p className="mt-1">
                  Berat Paket: {formatWeight(order.totalWeightGrams)} (
                  {order.chargeableWeightKg} kg tertagih)
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-base font-semibold text-foreground">
              Rincian Pembayaran
            </h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal Produk</span>
                <span className="tabular-nums">
                  {formatRupiah(order.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Ongkos Kirim</span>
                <span className="tabular-nums">
                  {formatRupiah(order.shippingCost)}
                </span>
              </div>
              {order.productDiscount > 0 && (
                <div className="flex justify-between font-medium text-primary">
                  <span>Diskon Voucher ({order.voucherCode})</span>
                  <span className="tabular-nums">
                    -{formatRupiah(order.productDiscount)}
                  </span>
                </div>
              )}
              {order.shippingDiscount > 0 && (
                <div className="flex justify-between font-medium text-primary">
                  <span>Subsidi Ongkir ({order.voucherCode})</span>
                  <span className="tabular-nums">
                    -{formatRupiah(order.shippingDiscount)}
                  </span>
                </div>
              )}
              {order.paymentFee > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Biaya Layanan</span>
                  <span className="tabular-nums">
                    {formatRupiah(order.paymentFee)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-3 text-lg font-bold text-foreground">
                <span>Total Tagihan</span>
                <span className="tabular-nums">
                  {formatRupiah(order.grandTotal)}
                </span>
              </div>
            </div>
          </section>

          <Link
            href="/produk"
            className="inline-flex h-11 w-full items-center justify-center rounded-full border border-border bg-card text-sm font-semibold text-foreground transition-colors hover:bg-muted no-print"
          >
            {labels.backToShop}
          </Link>
        </div>
      </div>

      {/* Pixel Retargeting Log */}
      {pixelEvents.length > 0 && (
        <section className="mt-8 rounded-3xl border border-border bg-card p-6 no-print">
          <div className="flex items-center gap-2">
            <ActivityIcon className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">
              {labels.pixelLogHeading}
            </h2>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead className="border-b border-border text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Event</th>
                  <th className="py-2 pr-4 font-semibold">Platform</th>
                  <th className="py-2 pr-4 font-semibold">Value</th>
                  <th className="py-2 font-semibold">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {pixelEvents.slice(0, 6).map((evt) => (
                  <tr key={evt.id}>
                    <td className="py-2.5 pr-4 font-mono font-semibold text-primary">
                      {evt.event}
                    </td>
                    <td className="py-2.5 pr-4 uppercase text-muted-foreground">
                      {evt.platforms.join(" · ")}
                    </td>
                    <td className="py-2.5 pr-4 tabular-nums text-foreground">
                      {formatRupiah(evt.payload.value)}
                    </td>
                    <td className="py-2.5 text-muted-foreground">
                      {new Date(evt.timestamp).toLocaleTimeString("id-ID")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
