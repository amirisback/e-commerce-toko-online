import type { OrderRecord, OrderStatus } from "./store-types";

const ORDERS_STORAGE_KEY = "sora_botanica_orders_v1";

export function generateOrderId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SB-${y}${m}${d}-${rand}`;
}

export function generateTrackingNumber(courier: string): string {
  const prefix =
    courier
      .replace(/[^A-Z]/gi, "")
      .toUpperCase()
      .slice(0, 3) || "SRA";
  const digits = Math.floor(100000000 + Math.random() * 900000000);
  return `${prefix}${digits}ID`;
}

export function getAllOrders(): OrderRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

export function getOrderById(id: string): OrderRecord | undefined {
  return getAllOrders().find((order) => order.id === id);
}

export function saveOrder(order: OrderRecord): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getAllOrders().filter((o) => o.id !== order.id);
    const updated = [order, ...existing].slice(0, 25);
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
}

export function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): OrderRecord | undefined {
  const existing = getOrderById(orderId);
  if (!existing) return undefined;

  const updated: OrderRecord = {
    ...existing,
    status,
    paidAt:
      status === "paid" && !existing.paidAt
        ? new Date().toISOString()
        : existing.paidAt,
  };

  saveOrder(updated);
  return updated;
}
