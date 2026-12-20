import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { CatalogClient } from "@/app/_components/catalog-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.catalog.title,
    description: dict.catalog.subtitle,
    locale,
    pathname: "/produk",
  });
}

function getParam(value: string | string[] | undefined, fallback = ""): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return fallback;
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ dict }, params] = await Promise.all([
    getCurrentDictionary(),
    searchParams,
  ]);

  return (
    <main className="flex-1 bg-background text-foreground">
      <CatalogClient
        labels={dict.catalog}
        initialQuery={getParam(params.q)}
        initialCategory={getParam(params.kategori, "all")}
        initialSkinType={getParam(params.kulit, "all")}
        initialPriceRange={getParam(params.harga, "all")}
        initialSort={getParam(params.urut, "bestseller")}
      />
    </main>
  );
}
