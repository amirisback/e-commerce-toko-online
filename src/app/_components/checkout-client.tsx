"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/app/_hooks/use-cart";
import {
  PAYMENT_METHODS,
  SHIPPING_DESTINATIONS,
  VOUCHERS,
} from "@/lib/store-data";
import {
  calculateShippingOptions,
  formatRupiah,
  formatWeight,
  getDestinationById,
} from "@/lib/shipping";
import {
  generateOrderId,
  generateTrackingNumber,
  saveOrder,
} from "@/lib/order-storage";
import { trackPixelEvent } from "@/lib/pixel-tracker";
import type { OrderRecord, PaymentGroup } from "@/lib/store-types";
import {
  ActivityIcon,
  ArrowRightIcon,
  BuildingBankIcon,
  CreditCardIcon,
  QrCodeIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  TagIcon,
  TruckIcon,
  WalletIcon,
} from "./icons";

export interface CheckoutLabels {
  title: string;
  subtitle: string;
  stepShipping: string;
  stepCourier: string;
  stepPayment: string;
  fullName: string;
  email: string;
  phone: string;
  cityLabel: string;
  address: string;
  postalCode: string;
  notes: string;
  chargeableWeight: string;
  paymentFee: string;
  shippingCost: string;
  grandTotal: string;
  placeOrder: string;
  processing: string;
  orderSummary: string;
  emptyNotice: string;
  pixelReadyBadge: string;
  voucherPlaceholder: string;
  applyVoucher: string;
  removeVoucher: string;
  subtotal: string;
  discount: string;
  exploreCatalog: string;
}

const PAYMENT_GROUP_LABELS: Record<PaymentGroup, string> = {
  qris: "QRIS Instan",
  va: "Virtual Account Bank",
  ewallet: "E-Wallet",
  card: "Kartu Kredit / Debit",
};

function PaymentIcon({ group }: { group: PaymentGroup }) {
  switch (group) {
    case "qris":
      return <QrCodeIcon className="h-5 w-5 text-primary" />;
    case "va":
      return <BuildingBankIcon className="h-5 w-5 text-primary" />;
    case "ewallet":
      return <WalletIcon className="h-5 w-5 text-primary" />;
    case "card":
      return <CreditCardIcon className="h-5 w-5 text-primary" />;
  }
}

export function CheckoutClient({ labels }: { labels: CheckoutLabels }) {
  const router = useRouter();
  const [destinationId, setDestinationId] = useState(
    SHIPPING_DESTINATIONS[0].id
  );
  const [selectedCourierId, setSelectedCourierId] = useState("jne-reg");
  const [selectedPaymentId, setSelectedPaymentId] = useState(
    PAYMENT_METHODS[0].id
  );

  // Base cart to compute shipping first
  const baseCart = useCart(0);
  const shippingOptions = useMemo(
    () =>
      calculateShippingOptions(destinationId, baseCart.totalWeightGrams || 0),
    [destinationId, baseCart.totalWeightGrams]
  );

  const activeCourier =
    shippingOptions.find((option) => option.courierId === selectedCourierId) ??
    shippingOptions[0];

  // Re-evaluate voucher with actual selected shipping cost
  const {
    items,
    voucherCode,
    subtotal,
    totalWeightGrams,
    chargeableWeightKg,
    voucherResult,
    applyVoucher,
    clear,
  } = useCart(activeCourier?.cost ?? 0);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [notes, setNotes] = useState("");
  const [voucherInput, setVoucherInput] = useState(voucherCode ?? "");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const initiatedRef = useRef(false);

  useEffect(() => {
    if (initiatedRef.current || items.length === 0) return;
    initiatedRef.current = true;

    trackPixelEvent("InitiateCheckout", {
      currency: "IDR",
      value: subtotal,
      content_type: "product",
      content_ids: items.map((item) => item.sku),
      contents: items.map((item) => ({
        item_id: item.sku,
        item_name: item.productName,
        variant: item.variantLabel,
        price: item.price,
        quantity: item.quantity,
      })),
      coupon: voucherCode ?? undefined,
    });
  }, [items, subtotal, voucherCode]);

  const selectedPayment =
    PAYMENT_METHODS.find((method) => method.id === selectedPaymentId) ??
    PAYMENT_METHODS[0];

  const productDiscount = voucherResult?.valid
    ? voucherResult.discountAmount
    : 0;
  const shippingDiscount = voucherResult?.valid
    ? voucherResult.shippingDiscount
    : 0;
  const shippingCost = activeCourier?.cost ?? 0;
  const paymentFee = selectedPayment.fee;
  const grandTotal = Math.max(
    0,
    subtotal -
      productDiscount +
      Math.max(0, shippingCost - shippingDiscount) +
      paymentFee
  );

  const groupedPayments = useMemo(() => {
    const groups: PaymentGroup[] = ["qris", "va", "ewallet", "card"];
    return groups.map((group) => ({
      group,
      label: PAYMENT_GROUP_LABELS[group],
      methods: PAYMENT_METHODS.filter((method) => method.group === group),
    }));
  }, []);

  const handleApplyVoucher = () => {
    applyVoucher(voucherInput.trim().toUpperCase());
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (items.length === 0) {
      setFormError(labels.emptyNotice);
      return;
    }

    if (!fullName.trim() || fullName.trim().length < 3) {
      setFormError("Mohon masukkan nama lengkap penerima (min. 3 karakter).");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError("Mohon masukkan alamat email yang valid untuk invoice.");
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, "").length < 9) {
      setFormError("Mohon masukkan nomor WhatsApp aktif yang valid.");
      return;
    }
    if (!address.trim() || address.trim().length < 10) {
      setFormError("Mohon lengkapi alamat pengiriman (jalan, no., kecamatan).");
      return;
    }
    if (!/^\d{5}$/.test(postalCode.trim())) {
      setFormError("Kode pos harus terdiri dari 5 digit angka.");
      return;
    }

    const destination =
      getDestinationById(destinationId) ?? SHIPPING_DESTINATIONS[0];
    if (!activeCourier) {
      setFormError("Pilih layanan kurir pengiriman terlebih dahulu.");
      return;
    }

    setIsSubmitting(true);

    const orderId = generateOrderId();
    const order: OrderRecord = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: "pending_payment",
      trackingNumber: generateTrackingNumber(activeCourier.courier),
      customer: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        destinationId: destination.id,
        cityName: destination.city,
        province: destination.province,
        address: address.trim(),
        postalCode: postalCode.trim(),
        notes: notes.trim() || undefined,
      },
      items: [...items],
      totalWeightGrams,
      chargeableWeightKg,
      courier: activeCourier,
      payment: selectedPayment,
      voucherCode: voucherResult?.valid ? (voucherCode ?? null) : null,
      subtotal,
      productDiscount,
      shippingDiscount,
      shippingCost,
      paymentFee,
      grandTotal,
    };

    saveOrder(order);

    trackPixelEvent("Purchase", {
      currency: "IDR",
      value: grandTotal,
      content_type: "product",
      content_ids: items.map((item) => item.sku),
      contents: items.map((item) => ({
        item_id: item.sku,
        item_name: item.productName,
        variant: item.variantLabel,
        price: item.price,
        quantity: item.quantity,
      })),
      transaction_id: orderId,
      coupon: order.voucherCode ?? undefined,
      shipping: Math.max(0, shippingCost - shippingDiscount),
    });

    clear();
    router.push(`/pesanan/${orderId}`);
  };

  if (items.length === 0 && !isSubmitting) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-sage text-primary">
          <ShoppingBagIcon className="h-9 w-9" />
        </div>
        <h1 className="mt-6 text-2xl font-semibold text-foreground">
          {labels.title}
        </h1>
        <p className="mt-3 max-w-md text-sm text-muted-foreground sm:text-base">
          {labels.emptyNotice}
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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            {labels.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {labels.subtitle}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-surface-sage px-3.5 py-1.5 text-xs font-semibold text-primary">
          <ActivityIcon className="h-3.5 w-3.5" />
          {labels.pixelReadyBadge}
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Left Steps */}
        <div className="space-y-6 lg:col-span-7">
          {formError && (
            <div
              role="alert"
              className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
            >
              {formError}
            </div>
          )}

          {/* Step 1: Shipping Address */}
          <section className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold text-foreground">
              {labels.stepShipping}
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="co-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  {labels.fullName} *
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Contoh: Nadia Pratiwi"
                  className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="co-email"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  {labels.email} *
                </label>
                <input
                  id="co-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nama@email.com"
                  className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="co-phone"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  {labels.phone} *
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="co-city"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  {labels.cityLabel} *
                </label>
                <select
                  id="co-city"
                  value={destinationId}
                  onChange={(event) => setDestinationId(event.target.value)}
                  className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  {SHIPPING_DESTINATIONS.map((dest) => (
                    <option key={dest.id} value={dest.id}>
                      {dest.city} — {dest.province}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="co-postal"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  {labels.postalCode} *
                </label>
                <input
                  id="co-postal"
                  type="text"
                  required
                  maxLength={5}
                  value={postalCode}
                  onChange={(event) =>
                    setPostalCode(event.target.value.replace(/\D/g, ""))
                  }
                  placeholder="12730"
                  className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground tabular-nums focus:border-primary focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="co-address"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  {labels.address} *
                </label>
                <textarea
                  id="co-address"
                  required
                  rows={3}
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Jl. Kemang Raya No. 18, RT 02 / RW 05, Bangka, Mampang Prapatan"
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="co-notes"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  {labels.notes}
                </label>
                <input
                  id="co-notes"
                  type="text"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Contoh: Titip di pos satpam jika rumah kosong"
                  className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Step 2: Shipping Courier */}
          <section className="rounded-3xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                <TruckIcon className="h-5 w-5 text-primary" />
                {labels.stepCourier}
              </h2>
              <span className="rounded-full bg-surface-sage px-3 py-1 text-xs font-semibold text-primary tabular-nums">
                {formatWeight(totalWeightGrams)} ({chargeableWeightKg} kg)
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {shippingOptions.map((option) => {
                const isSelected =
                  activeCourier?.courierId === option.courierId;
                return (
                  <button
                    key={option.courierId}
                    type="button"
                    onClick={() => setSelectedCourierId(option.courierId)}
                    className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "border-primary bg-surface-sage ring-1 ring-primary"
                        : "border-border bg-background hover:border-primary/40"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {option.serviceName}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Est. {option.etaDays}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-primary tabular-nums">
                      {formatRupiah(option.cost)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 3: Payment Method */}
          <section className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold text-foreground">
              {labels.stepPayment}
            </h2>

            <div className="mt-5 space-y-5">
              {groupedPayments.map((section) => (
                <div key={section.group}>
                  <p className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <PaymentIcon group={section.group} />
                    {section.label}
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {section.methods.map((method) => {
                      const isSelected = selectedPaymentId === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setSelectedPaymentId(method.id)}
                          className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                            isSelected
                              ? "border-primary bg-surface-sage ring-1 ring-primary"
                              : "border-border bg-background hover:border-primary/40"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-foreground">
                              {method.name}
                            </p>
                            <span className="text-[11px] font-medium text-primary tabular-nums">
                              {method.fee > 0
                                ? `+${formatRupiah(method.fee)}`
                                : "Gratis"}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {method.subtitle}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Order Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 space-y-5 rounded-3xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-lg font-semibold text-foreground">
              {labels.orderSummary}
            </h2>

            <ul className="max-h-72 divide-y divide-border overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.variantId} className="flex gap-3 py-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-sage">
                    <Image
                      src={item.image}
                      alt={item.productName}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium text-foreground">
                      {item.productName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.variantLabel} × {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-foreground tabular-nums">
                    {formatRupiah(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            {/* Voucher input */}
            <div className="space-y-2 border-t border-border pt-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <TagIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(event) => setVoucherInput(event.target.value)}
                    placeholder={labels.voucherPlaceholder}
                    className="h-9 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-xs uppercase text-foreground placeholder:normal-case placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyVoucher}
                  className="h-9 rounded-xl bg-surface-sage px-3.5 text-xs font-semibold text-primary hover:bg-primary hover:text-primary-foreground cursor-pointer"
                >
                  {labels.applyVoucher}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {VOUCHERS.map((voucher) => (
                  <button
                    key={voucher.code}
                    type="button"
                    onClick={() => {
                      setVoucherInput(voucher.code);
                      applyVoucher(voucher.code);
                    }}
                    className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[10px] font-semibold text-primary hover:border-primary cursor-pointer"
                  >
                    {voucher.code}
                  </button>
                ))}
              </div>
              {voucherCode && voucherResult && (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={
                      voucherResult.valid
                        ? "font-medium text-primary"
                        : "font-medium text-destructive"
                    }
                  >
                    {voucherResult.message}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      applyVoucher(null);
                      setVoucherInput("");
                    }}
                    className="shrink-0 text-muted-foreground underline cursor-pointer"
                  >
                    {labels.removeVoucher}
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>{labels.subtotal}</span>
                <span className="tabular-nums">{formatRupiah(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>
                  {labels.shippingCost} ({activeCourier?.courier})
                </span>
                <span className="tabular-nums">
                  {formatRupiah(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>{labels.chargeableWeight}</span>
                <span className="tabular-nums">{chargeableWeightKg} kg</span>
              </div>
              {productDiscount > 0 && (
                <div className="flex justify-between font-medium text-primary">
                  <span>{labels.discount} (Produk)</span>
                  <span className="tabular-nums">
                    -{formatRupiah(productDiscount)}
                  </span>
                </div>
              )}
              {shippingDiscount > 0 && (
                <div className="flex justify-between font-medium text-primary">
                  <span>{labels.discount} (Ongkir)</span>
                  <span className="tabular-nums">
                    -{formatRupiah(shippingDiscount)}
                  </span>
                </div>
              )}
              {paymentFee > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>{labels.paymentFee}</span>
                  <span className="tabular-nums">
                    {formatRupiah(paymentFee)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-3 text-lg font-bold text-foreground">
                <span>{labels.grandTotal}</span>
                <span className="tabular-nums">{formatRupiah(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              <ShieldCheckIcon className="h-4 w-4" />
              {isSubmitting ? labels.processing : labels.placeOrder}
            </button>

            <p className="text-center text-xs text-muted-foreground">
              Pembayaran bersifat simulasi aman untuk pengujian alur D2C
              end-to-end.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
