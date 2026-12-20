import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { OrderDetailClient } from "@/app/_components/order-detail-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const [{ locale, dict }, { id }] = await Promise.all([
    getCurrentDictionary(),
    params,
  ]);
  return generatePageSeo({
    title: `${dict.order.invoiceNumber} ${id}`,
    description: dict.order.title,
    locale,
    pathname: `/pesanan/${id}`,
    noIndex: true,
  });
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ dict }, { id }] = await Promise.all([
    getCurrentDictionary(),
    params,
  ]);

  return (
    <main className="flex-1 bg-background text-foreground">
      <OrderDetailClient orderId={id} labels={dict.order} />
    </main>
  );
}
