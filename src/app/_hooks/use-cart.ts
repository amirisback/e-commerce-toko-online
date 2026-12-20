"use client";

import { useSyncExternalStore } from "react";
import {
  addToCart,
  clearCart,
  closeCartDrawer,
  getCartSnapshot,
  getDrawerSnapshot,
  getServerCartSnapshot,
  getServerDrawerSnapshot,
  openCartDrawer,
  removeCartItem,
  setCartVoucher,
  subscribeCart,
  subscribeDrawer,
  updateCartItemQuantity,
} from "@/lib/cart-storage";
import { calculateChargeableWeightKg, validateVoucher } from "@/lib/shipping";
import type {
  CartItem,
  Product,
  ProductVariant,
  VoucherValidationResult,
} from "@/lib/store-types";

export interface UseCartReturn {
  items: CartItem[];
  voucherCode: string | null;
  itemCount: number;
  subtotal: number;
  totalWeightGrams: number;
  chargeableWeightKg: number;
  voucherResult: VoucherValidationResult | null;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (
    product: Product,
    variant: ProductVariant,
    quantity?: number,
    options?: { openDrawer?: boolean }
  ) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  applyVoucher: (code: string | null) => void;
  clear: () => void;
}

export function useCart(shippingCost = 0): UseCartReturn {
  const state = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerCartSnapshot
  );

  const isDrawerOpen = useSyncExternalStore(
    subscribeDrawer,
    getDrawerSnapshot,
    getServerDrawerSnapshot
  );

  const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = state.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const totalWeightGrams = state.items.reduce(
    (sum, item) => sum + item.weightGrams * item.quantity,
    0
  );
  const chargeableWeightKg = calculateChargeableWeightKg(totalWeightGrams);

  const voucherResult = state.voucherCode
    ? validateVoucher(state.voucherCode, subtotal, shippingCost)
    : null;

  return {
    items: state.items,
    voucherCode: state.voucherCode,
    itemCount,
    subtotal,
    totalWeightGrams,
    chargeableWeightKg,
    voucherResult,
    isDrawerOpen,
    openDrawer: openCartDrawer,
    closeDrawer: closeCartDrawer,
    addItem: addToCart,
    updateQuantity: updateCartItemQuantity,
    removeItem: removeCartItem,
    applyVoucher: setCartVoucher,
    clear: clearCart,
  };
}
