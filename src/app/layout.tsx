import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo, generateOrganizationJsonLd } from "@/lib/seo";
import { ThemeProvider } from "./providers";
import { SiteHeader } from "./_components/site-header";
import { SiteFooter } from "./_components/site-footer";
import { CartDrawer } from "./_components/cart-drawer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();

  return {
    ...generatePageSeo({
      title: dict.metadata.title,
      description: dict.metadata.description,
      locale,
    }),
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: dict.metadata.title,
    },
    formatDetection: {
      telephone: false,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9faf8" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0f0c" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, dict } = await getCurrentDictionary();
  const organizationJsonLd = generateOrganizationJsonLd();

  const headerLabels = {
    appName: dict.common.appName,
    home: dict.nav.home,
    catalog: dict.nav.catalog,
    serum: dict.nav.serum,
    moisturizer: dict.nav.moisturizer,
    sunscreen: dict.nav.sunscreen,
    cleanser: dict.nav.cleanser,
    cart: dict.nav.cart,
    menu: dict.nav.menu,
    close: dict.common.close,
    search: dict.common.search,
    voucherAnnouncement:
      locale === "id"
        ? "Kode SORA15: Diskon 15% · ONGKIRGRATIS: Subsidi Ongkir s/d Rp 30.000 · Pesanan Otomatis 24 Jam"
        : "Code SORA15: 15% Off · ONGKIRGRATIS: Up to Rp 30,000 Shipping Off · 24/7 Automated Orders",
  };

  const footerLabels = {
    appName: dict.common.appName,
    tagline: dict.footer.tagline,
    shopHeading: dict.footer.shopHeading,
    orderHeading: dict.footer.orderHeading,
    promoHeading: dict.footer.promoHeading,
    directGuarantee: dict.footer.directGuarantee,
    copyright: dict.footer.copyright,
    madeWith: dict.footer.madeWith,
    catalog: dict.nav.catalog,
    serum: dict.nav.serum,
    moisturizer: dict.nav.moisturizer,
    sunscreen: dict.nav.sunscreen,
    cleanser: dict.nav.cleanser,
    cart: dict.nav.cart,
    checkout: dict.nav.checkout,
  };

  const drawerLabels = {
    drawerTitle: dict.cart.drawerTitle,
    close: dict.common.close,
    emptyTitle: dict.cart.emptyTitle,
    emptyDescription: dict.cart.emptyDescription,
    exploreCatalog: dict.cart.exploreCatalog,
    totalWeight: dict.cart.totalWeight,
    voucherPlaceholder: dict.cart.voucherPlaceholder,
    applyVoucher: dict.cart.applyVoucher,
    removeVoucher: dict.cart.removeVoucher,
    subtotal: dict.cart.subtotal,
    discount: dict.cart.discount,
    estimatedTotal: dict.cart.estimatedTotal,
    shippingCalculatedNote: dict.cart.shippingCalculatedNote,
    proceedCheckout: dict.cart.proceedCheckout,
    viewFullCart: dict.cart.viewFullCart,
    itemCount: dict.cart.itemCount,
  };

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* JSON-LD Structured Data — Organization */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <SiteHeader labels={headerLabels} />
          <div className="flex flex-1 flex-col">{children}</div>
          <SiteFooter labels={footerLabels} />
          <CartDrawer labels={drawerLabels} />
        </ThemeProvider>
      </body>
    </html>
  );
}
