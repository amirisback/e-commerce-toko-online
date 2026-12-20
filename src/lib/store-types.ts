export type ProductCategory =
  "serum" | "moisturizer" | "sunscreen" | "cleanser" | "toner" | "bundle";

export type SkinType =
  "semua" | "berminyak" | "kering" | "sensitif" | "kombinasi" | "berjerawat";

export interface ProductVariant {
  id: string;
  label: string;
  size: string;
  price: number;
  compareAtPrice?: number;
  weightGrams: number;
  stock: number;
  sku: string;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  skinType: SkinType;
  rating: number;
  date: string;
  verified: boolean;
  variantLabel: string;
  comment: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: ProductCategory;
  skinTypes: SkinType[];
  bpomNumber: string;
  keyIngredients: string[];
  description: string;
  howToUse: string;
  image: string;
  gallery: string[];
  rating: number;
  reviewCount: number;
  isBestSeller: boolean;
  isNew: boolean;
  badge?: string;
  variants: ProductVariant[];
  reviews: ProductReview[];
}

export type VoucherType = "percent" | "shipping" | "fixed";

export interface Voucher {
  code: string;
  title: string;
  description: string;
  type: VoucherType;
  value: number;
  minSubtotal: number;
  maxDiscount?: number;
}

export interface VoucherValidationResult {
  valid: boolean;
  voucher?: Voucher;
  discountAmount: number;
  shippingDiscount: number;
  message: string;
}

export interface ShippingDestination {
  id: string;
  city: string;
  province: string;
  zone: "jabodetabek" | "jawa" | "bali_sumatera" | "luar_jawa";
  baseRatePerKg: number;
  instantAvailable: boolean;
}

export interface CourierService {
  id: string;
  courier: "JNE" | "J&T" | "SiCepat" | "Instan";
  serviceName: string;
  etaDays: string;
  multiplier: number;
  baseExtra: number;
  isInstant?: boolean;
}

export interface ShippingQuote {
  courierId: string;
  courier: CourierService["courier"];
  serviceName: string;
  etaDays: string;
  chargeableWeightKg: number;
  cost: number;
  isInstant: boolean;
}

export type PaymentGroup = "qris" | "va" | "ewallet" | "card";

export interface PaymentMethod {
  id: string;
  group: PaymentGroup;
  name: string;
  subtitle: string;
  fee: number;
  accountCode: string;
  instructions: string[];
}

export interface CartItem {
  productId: string;
  slug: string;
  productName: string;
  image: string;
  variantId: string;
  variantLabel: string;
  sku: string;
  price: number;
  weightGrams: number;
  stock: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  voucherCode: string | null;
}

export type OrderStatus =
  "pending_payment" | "paid" | "processing" | "shipped" | "delivered";

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  destinationId: string;
  cityName: string;
  province: string;
  address: string;
  postalCode: string;
  notes?: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  paidAt?: string;
  status: OrderStatus;
  trackingNumber: string;
  customer: ShippingAddress;
  items: CartItem[];
  totalWeightGrams: number;
  chargeableWeightKg: number;
  courier: ShippingQuote;
  payment: PaymentMethod;
  voucherCode: string | null;
  subtotal: number;
  productDiscount: number;
  shippingDiscount: number;
  shippingCost: number;
  paymentFee: number;
  grandTotal: number;
}
