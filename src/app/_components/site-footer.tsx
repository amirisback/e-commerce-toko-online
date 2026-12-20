import Link from "next/link";
import { VOUCHERS } from "@/lib/store-data";
import { LeafLogo, ShieldCheckIcon, TruckIcon } from "./icons";

export interface SiteFooterLabels {
  appName: string;
  tagline: string;
  shopHeading: string;
  orderHeading: string;
  promoHeading: string;
  directGuarantee: string;
  copyright: string;
  madeWith: string;
  catalog: string;
  serum: string;
  moisturizer: string;
  sunscreen: string;
  cleanser: string;
  cart: string;
  checkout: string;
}

export function SiteFooter({ labels }: { labels: SiteFooterLabels }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface-sand/60 text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-foreground"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <LeafLogo className="h-5 w-5" />
              </span>
              <span className="text-lg font-semibold tracking-tight">
                {labels.appName}
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {labels.tagline}
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-medium text-primary">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-sage px-3 py-1">
                <ShieldCheckIcon className="h-3.5 w-3.5" />
                BPOM Certified
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-sage px-3 py-1">
                <TruckIcon className="h-3.5 w-3.5" />
                JNE · J&amp;T · SiCepat
              </span>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold tracking-wide text-foreground">
              {labels.shopHeading}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/produk"
                  className="transition-colors hover:text-primary"
                >
                  {labels.catalog}
                </Link>
              </li>
              <li>
                <Link
                  href="/produk?kategori=serum"
                  className="transition-colors hover:text-primary"
                >
                  {labels.serum}
                </Link>
              </li>
              <li>
                <Link
                  href="/produk?kategori=moisturizer"
                  className="transition-colors hover:text-primary"
                >
                  {labels.moisturizer}
                </Link>
              </li>
              <li>
                <Link
                  href="/produk?kategori=sunscreen"
                  className="transition-colors hover:text-primary"
                >
                  {labels.sunscreen}
                </Link>
              </li>
              <li>
                <Link
                  href="/produk?kategori=cleanser"
                  className="transition-colors hover:text-primary"
                >
                  {labels.cleanser}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold tracking-wide text-foreground">
              {labels.orderHeading}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/keranjang"
                  className="transition-colors hover:text-primary"
                >
                  {labels.cart}
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout"
                  className="transition-colors hover:text-primary"
                >
                  {labels.checkout}
                </Link>
              </li>
              <li>
                <Link
                  href="/produk?kategori=bundle"
                  className="transition-colors hover:text-primary"
                >
                  Ritual Set (Hemat 18%)
                </Link>
              </li>
              <li className="pt-1 text-xs leading-relaxed">
                Studio Formulasi: Kemang, Jakarta Selatan
                <br />
                Operasional Pesanan: 24 Jam Otomatis
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold tracking-wide text-foreground">
              {labels.promoHeading}
            </h2>
            <div className="mt-4 space-y-2.5">
              {VOUCHERS.map((voucher) => (
                <div
                  key={voucher.code}
                  className="rounded-lg border border-border bg-card p-3"
                >
                  <p className="font-mono text-xs font-semibold text-primary">
                    {voucher.code}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {voucher.title}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>{labels.copyright.replace("{year}", String(year))}</p>
          <p>{labels.directGuarantee}</p>
        </div>
        <p className="mt-2 text-xs text-muted-foreground/80">
          {labels.madeWith}
        </p>
      </div>
    </footer>
  );
}
