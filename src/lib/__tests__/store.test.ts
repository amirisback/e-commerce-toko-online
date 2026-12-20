import { describe, it, expect } from "vitest";
import {
  PRODUCTS,
  SHIPPING_DESTINATIONS,
  VOUCHERS,
  PAYMENT_METHODS,
  getProductBySlug,
  getBestSellerProducts,
} from "../store-data";
import {
  calculateChargeableWeightKg,
  calculateShippingOptions,
  formatRupiah,
  formatWeight,
  validateVoucher,
} from "../shipping";
import { trackPixelEvent } from "../pixel-tracker";

describe("Sora Botanica Store Domain Logic", () => {
  it("contains valid products, unique slugs, and non-empty variants", () => {
    expect(PRODUCTS.length).toBeGreaterThanOrEqual(8);
    const slugs = new Set(PRODUCTS.map((p) => p.slug));
    expect(slugs.size).toBe(PRODUCTS.length);

    for (const product of PRODUCTS) {
      expect(product.variants.length).toBeGreaterThan(0);
      expect(product.image.startsWith("/images/")).toBe(true);
      for (const variant of product.variants) {
        expect(variant.price).toBeGreaterThan(0);
        expect(variant.weightGrams).toBeGreaterThan(0);
      }
    }

    expect(getProductBySlug("centella-calming-barrier-serum")).toBeDefined();
    expect(getBestSellerProducts().length).toBeGreaterThan(0);
    expect(SHIPPING_DESTINATIONS.length).toBeGreaterThan(5);
    expect(PAYMENT_METHODS.length).toBeGreaterThan(4);
    expect(VOUCHERS.some((v) => v.code === "SORA15")).toBe(true);
    expect(VOUCHERS.some((v) => v.code === "ONGKIRGRATIS")).toBe(true);
  });

  it("formats rupiah and weight correctly", () => {
    expect(formatRupiah(189000)).toContain("189");
    expect(formatRupiah(0)).toBe("Rp 0");
    expect(formatWeight(350)).toBe("350 g");
    expect(formatWeight(1500)).toBe("1.5 kg");
  });

  it("calculates chargeable weight and shipping options per courier", () => {
    expect(calculateChargeableWeightKg(0)).toBe(1);
    expect(calculateChargeableWeightKg(500)).toBe(1);
    expect(calculateChargeableWeightKg(1200)).toBe(1);
    expect(calculateChargeableWeightKg(1400)).toBe(2);

    const jakartaOptions = calculateShippingOptions("jaksel", 400);
    expect(jakartaOptions.some((o) => o.isInstant)).toBe(true);
    expect(jakartaOptions.some((o) => o.courier === "JNE")).toBe(true);
    expect(jakartaOptions.some((o) => o.courier === "J&T")).toBe(true);
    expect(jakartaOptions.some((o) => o.courier === "SiCepat")).toBe(true);

    const makassarOptions = calculateShippingOptions("makassar", 400);
    expect(makassarOptions.some((o) => o.isInstant)).toBe(false);
  });

  it("validates promo vouchers accurately", () => {
    const tooLow = validateVoucher("SORA15", 100000);
    expect(tooLow.valid).toBe(false);

    const percentOk = validateVoucher("sora15", 200000);
    expect(percentOk.valid).toBe(true);
    expect(percentOk.discountAmount).toBe(30000);

    const percentCapped = validateVoucher("SORA15", 1000000);
    expect(percentCapped.valid).toBe(true);
    expect(percentCapped.discountAmount).toBe(75000);

    const shippingOk = validateVoucher("ONGKIRGRATIS", 150000, 18000);
    expect(shippingOk.valid).toBe(true);
    expect(shippingOk.shippingDiscount).toBe(18000);

    const invalid = validateVoucher("TIDAKADA", 300000);
    expect(invalid.valid).toBe(false);
  });

  it("creates structured pixel tracking events safely outside browser", () => {
    const evt = trackPixelEvent("AddToCart", {
      currency: "IDR",
      value: 189000,
      content_type: "product",
      content_ids: ["SB-SRM-CNT30"],
      contents: [
        {
          item_id: "SB-SRM-CNT30",
          item_name: "Centella 5% Calming Barrier Serum",
          price: 189000,
          quantity: 1,
        },
      ],
    });

    expect(evt.event).toBe("AddToCart");
    expect(evt.platforms).toEqual(["meta", "tiktok", "ga4"]);
    expect(evt.payload.value).toBe(189000);
  });
});
