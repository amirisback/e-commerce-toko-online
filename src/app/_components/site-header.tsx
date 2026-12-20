"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/app/_hooks/use-cart";
import {
  CloseIcon,
  LeafLogo,
  MenuIcon,
  SearchIcon,
  ShoppingBagIcon,
} from "./icons";

export interface SiteHeaderLabels {
  appName: string;
  home: string;
  catalog: string;
  serum: string;
  moisturizer: string;
  sunscreen: string;
  cleanser: string;
  cart: string;
  menu: string;
  close: string;
  search: string;
  voucherAnnouncement: string;
}

export function SiteHeader({ labels }: { labels: SiteHeaderLabels }) {
  const pathname = usePathname();
  const { itemCount, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    if (mobileOpen) {
      window.addEventListener("keydown", onKeyDown);
    }
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const navLinks = [
    { href: "/", label: labels.home },
    { href: "/produk", label: labels.catalog },
    { href: "/produk?kategori=serum", label: labels.serum },
    { href: "/produk?kategori=moisturizer", label: labels.moisturizer },
    { href: "/produk?kategori=sunscreen", label: labels.sunscreen },
    { href: "/produk?kategori=cleanser", label: labels.cleanser },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="bg-primary px-4 py-1.5 text-center text-xs font-medium tracking-wide text-primary-foreground">
        {labels.voucherAnnouncement}
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2.5 text-foreground transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-sage text-primary">
            <LeafLogo className="h-5 w-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight">
            {labels.appName}
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 lg:flex"
        >
          {navLinks.map((link) => {
            const isExactHome = link.href === "/" && pathname === "/";
            const isCatalog =
              link.href === "/produk" && pathname.startsWith("/produk");
            const active = isExactHome || isCatalog;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-surface-sage text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/produk"
            aria-label={labels.search}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted"
          >
            <SearchIcon className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`${labels.cart} (${itemCount})`}
            className="relative inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer"
          >
            <ShoppingBagIcon className="h-4 w-4" />
            <span className="hidden sm:inline">{labels.cart}</span>
            <span
              data-testid="header-cart-count"
              className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary-foreground/20 px-1.5 py-0.5 text-xs font-semibold tabular-nums"
            >
              {itemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? labels.close : labels.menu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted lg:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <CloseIcon className="h-5 w-5" />
            ) : (
              <MenuIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="border-t border-border bg-background px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-sage hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/keranjang"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-surface-sage"
            >
              {labels.cart} ({itemCount})
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
