import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { CheckoutClient } from "@/app/_components/checkout-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.checkout.title,
    description: dict.checkout.subtitle,
    locale,
    pathname: "/checkout",
    noIndex: true,
  });
}

export default async function CheckoutPage() {
  const { dict } = await getCurrentDictionary();

  return (
    <main className="flex-1 bg-background text-foreground">
      <CheckoutClient
        labels={{
          ...dict.checkout,
          voucherPlaceholder: dict.cart.voucherPlaceholder,
          applyVoucher: dict.cart.applyVoucher,
          removeVoucher: dict.cart.removeVoucher,
          subtotal: dict.cart.subtotal,
          discount: dict.cart.discount,
          exploreCatalog: dict.cart.exploreCatalog,
        }}
      />
    </main>
  );
}
