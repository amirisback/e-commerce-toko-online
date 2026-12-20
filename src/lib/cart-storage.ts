import type {
  CartItem,
  CartState,
  Product,
  ProductVariant,
} from "./store-types";
import { trackPixelEvent } from "./pixel-tracker";

const CART_STORAGE_KEY = "sora_botanica_cart_v1";
const CART_EVENT = "sora:cart-updated";
const DRAWER_EVENT = "sora:drawer-updated";

const EMPTY_CART: CartState = { items: [], voucherCode: null };

let cachedRaw: string | null = null;
let cachedCart: CartState = EMPTY_CART;
let drawerOpenState = false;

function emitCartUpdate(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CART_EVENT));
  }
}

function emitDrawerUpdate(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(DRAWER_EVENT));
  }
}

export function getServerCartSnapshot(): CartState {
  return EMPTY_CART;
}

export function getCartSnapshot(): CartState {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedCart;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedCart = EMPTY_CART;
      return cachedCart;
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "items" in parsed &&
      Array.isArray((parsed as CartState).items)
    ) {
      const state = parsed as CartState;
      cachedCart = {
        items: state.items,
        voucherCode:
          typeof state.voucherCode === "string" ? state.voucherCode : null,
      };
      return cachedCart;
    }
    cachedCart = EMPTY_CART;
    return cachedCart;
  } catch {
    cachedCart = EMPTY_CART;
    return cachedCart;
  }
}

function writeCartState(next: CartState): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedCart = next;
    window.localStorage.setItem(CART_STORAGE_KEY, serialized);
    emitCartUpdate();
  } catch {
    // Ignore storage quota errors
  }
}

export function subscribeCart(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;

  const onStorage = (event: StorageEvent): void => {
    if (event.key === CART_STORAGE_KEY) {
      cachedRaw = null;
      listener();
    }
  };

  window.addEventListener(CART_EVENT, listener);
  window.addEventListener("storage", onStorage);

  return () => {
    window.removeEventListener(CART_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getDrawerSnapshot(): boolean {
  return drawerOpenState;
}

export function getServerDrawerSnapshot(): boolean {
  return false;
}

export function subscribeDrawer(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(DRAWER_EVENT, listener);
  return () => {
    window.removeEventListener(DRAWER_EVENT, listener);
  };
}

export function openCartDrawer(): void {
  drawerOpenState = true;
  emitDrawerUpdate();
}

export function closeCartDrawer(): void {
  drawerOpenState = false;
  emitDrawerUpdate();
}

export function addToCart(
  product: Product,
  variant: ProductVariant,
  quantity = 1,
  options?: { openDrawer?: boolean }
): void {
  const current = getCartSnapshot();
  const safeQty = Math.max(1, Math.min(quantity, variant.stock));
  const existingIndex = current.items.findIndex(
    (item) => item.productId === product.id && item.variantId === variant.id
  );

  let nextItems: CartItem[];
  if (existingIndex >= 0) {
    nextItems = current.items.map((item, idx) =>
      idx === existingIndex
        ? {
            ...item,
            quantity: Math.min(item.quantity + safeQty, variant.stock),
            stock: variant.stock,
            price: variant.price,
          }
        : item
    );
  } else {
    const newItem: CartItem = {
      productId: product.id,
      slug: product.slug,
      productName: product.name,
      image: product.image,
      variantId: variant.id,
      variantLabel: variant.label,
      sku: variant.sku,
      price: variant.price,
      weightGrams: variant.weightGrams,
      stock: variant.stock,
      quantity: safeQty,
    };
    nextItems = [...current.items, newItem];
  }

  writeCartState({ ...current, items: nextItems });

  trackPixelEvent("AddToCart", {
    currency: "IDR",
    value: variant.price * safeQty,
    content_type: "product",
    content_ids: [variant.sku],
    contents: [
      {
        item_id: variant.sku,
        item_name: product.name,
        variant: variant.label,
        price: variant.price,
        quantity: safeQty,
      },
    ],
  });

  if (options?.openDrawer !== false) {
    openCartDrawer();
  }
}

export function updateCartItemQuantity(
  variantId: string,
  quantity: number
): void {
  const current = getCartSnapshot();
  if (quantity <= 0) {
    removeCartItem(variantId);
    return;
  }

  const nextItems = current.items.map((item) =>
    item.variantId === variantId
      ? { ...item, quantity: Math.min(quantity, item.stock) }
      : item
  );

  writeCartState({ ...current, items: nextItems });
}

export function removeCartItem(variantId: string): void {
  const current = getCartSnapshot();
  const nextItems = current.items.filter(
    (item) => item.variantId !== variantId
  );
  writeCartState({
    items: nextItems,
    voucherCode: nextItems.length === 0 ? null : current.voucherCode,
  });
}

export function setCartVoucher(code: string | null): void {
  const current = getCartSnapshot();
  writeCartState({
    ...current,
    voucherCode: code ? code.trim().toUpperCase() : null,
  });
}

export function clearCart(): void {
  writeCartState({ items: [], voucherCode: null });
}
