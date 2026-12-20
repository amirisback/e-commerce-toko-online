export type PixelEventName =
  "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase";

export interface PixelEventItem {
  item_id: string;
  item_name: string;
  variant?: string;
  price: number;
  quantity: number;
}

export interface PixelEventPayload {
  currency: "IDR";
  value: number;
  content_type: "product";
  content_ids: string[];
  contents: PixelEventItem[];
  transaction_id?: string;
  coupon?: string;
  shipping?: number;
}

export interface RecordedPixelEvent {
  id: string;
  event: PixelEventName;
  timestamp: string;
  platforms: ("meta" | "tiktok" | "ga4")[];
  payload: PixelEventPayload;
}

interface AdPixelWindow extends Window {
  fbq?: (
    command: "track",
    eventName: PixelEventName,
    params: Record<string, unknown>
  ) => void;
  ttq?: {
    track: (eventName: PixelEventName, params: Record<string, unknown>) => void;
  };
  gtag?: (
    command: "event",
    eventName: string,
    params: Record<string, unknown>
  ) => void;
}

const PIXEL_LOG_KEY = "sora_botanica_pixel_events";
const MAX_STORED_EVENTS = 30;

const GA4_EVENT_MAP: Record<PixelEventName, string> = {
  ViewContent: "view_item",
  AddToCart: "add_to_cart",
  InitiateCheckout: "begin_checkout",
  Purchase: "purchase",
};

export function getRecordedPixelEvents(): RecordedPixelEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PIXEL_LOG_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RecordedPixelEvent[]) : [];
  } catch {
    return [];
  }
}

export function clearRecordedPixelEvents(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PIXEL_LOG_KEY);
  } catch {
    // Ignore storage quota errors
  }
}

export function trackPixelEvent(
  event: PixelEventName,
  payload: PixelEventPayload
): RecordedPixelEvent {
  const platforms: ("meta" | "tiktok" | "ga4")[] = ["meta", "tiktok", "ga4"];

  const record: RecordedPixelEvent = {
    id: `px-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    event,
    timestamp: new Date().toISOString(),
    platforms,
    payload,
  };

  if (typeof window !== "undefined") {
    const win = window as AdPixelWindow;

    // 1. Meta Pixel (fbq)
    if (typeof win.fbq === "function") {
      win.fbq("track", event, {
        currency: payload.currency,
        value: payload.value,
        content_ids: payload.content_ids,
        content_type: payload.content_type,
      });
    }

    // 2. TikTok Pixel (ttq)
    if (win.ttq && typeof win.ttq.track === "function") {
      win.ttq.track(event, {
        currency: payload.currency,
        value: payload.value,
        contents: payload.contents,
      });
    }

    // 3. Google Analytics 4 (gtag)
    if (typeof win.gtag === "function") {
      win.gtag("event", GA4_EVENT_MAP[event], {
        currency: payload.currency,
        value: payload.value,
        transaction_id: payload.transaction_id,
        coupon: payload.coupon,
        shipping: payload.shipping,
        items: payload.contents,
      });
    }

    // Persist audit log for D2C verification & debugging
    try {
      const existing = getRecordedPixelEvents();
      const updated = [record, ...existing].slice(0, MAX_STORED_EVENTS);
      window.localStorage.setItem(PIXEL_LOG_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  }

  return record;
}
