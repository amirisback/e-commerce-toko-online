import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { CartPageClient } from "@/app/_components/cart-page-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.cart.title,
    description: dict.cart.shippingCalculatedNote,
    locale,
    pathname: "/keranjang",
    noIndex: true,
  });
}

export default async function CartPage() {
  const { dict } = await getCurrentDictionary();

  return (
    <main className="flex-1 bg-background text-foreground">
      <CartPageClient
        labels={{
          title: dict.cart.title,
          emptyTitle: dict.cart.emptyTitle,
          emptyDescription: dict.cart.emptyDescription,
          exploreCatalog: dict.cart.exploreCatalog,
          itemCount: dict.cart.itemCount,
          totalWeight: dict.cart.totalWeight,
          voucherLabel: dict.cart.voucherLabel,
          voucherPlaceholder: dict.cart.voucherPlaceholder,
          applyVoucher: dict.cart.applyVoucher,
          removeVoucher: dict.cart.removeVoucher,
          subtotal: dict.cart.subtotal,
          discount: dict.cart.discount,
          estimatedTotal: dict.cart.estimatedTotal,
          shippingCalculatedNote: dict.cart.shippingCalculatedNote,
          proceedCheckout: dict.cart.proceedCheckout,
          clearCart: dict.cart.clearCart,
          continueShopping: dict.cart.continueShopping,
        }}
      />
    </main>
  );
}
