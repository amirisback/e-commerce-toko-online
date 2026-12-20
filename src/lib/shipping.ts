import {
  COURIER_SERVICES,
  SHIPPING_DESTINATIONS,
  VOUCHERS,
} from "./store-data";
import type {
  ShippingDestination,
  ShippingQuote,
  VoucherValidationResult,
} from "./store-types";

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp ${safe.toLocaleString("id-ID")}`;
}

export function formatWeight(grams: number): string {
  if (grams >= 1000) {
    const kg = (grams / 1000).toFixed(2).replace(/\.?0+$/, "");
    return `${kg} kg`;
  }
  return `${grams} g`;
}

/**
 * Standard Indonesian courier chargeable weight calculation:
 * Minimum 1 kg. Tolerance +300g per kg before rounding up to next kg.
 */
export function calculateChargeableWeightKg(totalWeightGrams: number): number {
  if (totalWeightGrams <= 0) return 1;
  const wholeKg = Math.floor(totalWeightGrams / 1000);
  const remainder = totalWeightGrams % 1000;
  if (wholeKg === 0) return 1;
  return remainder > 300 ? wholeKg + 1 : wholeKg;
}

export function getDestinationById(
  destinationId: string
): ShippingDestination | undefined {
  return SHIPPING_DESTINATIONS.find((dest) => dest.id === destinationId);
}

export function calculateShippingOptions(
  destinationId: string,
  totalWeightGrams: number
): ShippingQuote[] {
  const destination =
    getDestinationById(destinationId) ?? SHIPPING_DESTINATIONS[0];
  const chargeableWeightKg = calculateChargeableWeightKg(totalWeightGrams);

  return COURIER_SERVICES.filter(
    (service) => !service.isInstant || destination.instantAvailable
  ).map((service) => {
    const rawCost =
      destination.baseRatePerKg * chargeableWeightKg * service.multiplier +
      service.baseExtra;
    const roundedCost = Math.ceil(rawCost / 1000) * 1000;

    return {
      courierId: service.id,
      courier: service.courier,
      serviceName: service.serviceName,
      etaDays: service.etaDays,
      chargeableWeightKg,
      cost: roundedCost,
      isInstant: Boolean(service.isInstant),
    };
  });
}

export function validateVoucher(
  rawCode: string,
  subtotal: number,
  shippingCost = 0
): VoucherValidationResult {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return {
      valid: false,
      discountAmount: 0,
      shippingDiscount: 0,
      message: "Masukkan kode voucher terlebih dahulu.",
    };
  }

  const voucher = VOUCHERS.find((v) => v.code === normalized);
  if (!voucher) {
    return {
      valid: false,
      discountAmount: 0,
      shippingDiscount: 0,
      message: "Kode voucher tidak valid. Coba SORA15 atau ONGKIRGRATIS.",
    };
  }

  if (subtotal < voucher.minSubtotal) {
    return {
      valid: false,
      voucher,
      discountAmount: 0,
      shippingDiscount: 0,
      message: `Minimal belanja ${formatRupiah(voucher.minSubtotal)} untuk kode ${voucher.code}.`,
    };
  }

  if (voucher.type === "percent") {
    const calculated = Math.round((subtotal * voucher.value) / 100);
    const capped = voucher.maxDiscount
      ? Math.min(calculated, voucher.maxDiscount)
      : calculated;
    return {
      valid: true,
      voucher,
      discountAmount: capped,
      shippingDiscount: 0,
      message: `Voucher ${voucher.code} aktif! Hemat ${formatRupiah(capped)}.`,
    };
  }

  if (voucher.type === "fixed") {
    const capped = Math.min(voucher.value, subtotal);
    return {
      valid: true,
      voucher,
      discountAmount: capped,
      shippingDiscount: 0,
      message: `Voucher ${voucher.code} aktif! Potongan ${formatRupiah(capped)}.`,
    };
  }

  // Shipping voucher
  const appliedShipping =
    shippingCost > 0 ? Math.min(voucher.value, shippingCost) : voucher.value;
  return {
    valid: true,
    voucher,
    discountAmount: 0,
    shippingDiscount: appliedShipping,
    message:
      shippingCost > 0
        ? `Voucher ${voucher.code} aktif! Subsidi ongkir ${formatRupiah(appliedShipping)}.`
        : `Voucher ${voucher.code} aktif! Gratis ongkir s/d ${formatRupiah(voucher.value)} di checkout.`,
  };
}
