"use client";

import { useState } from "react";
import { VOUCHERS } from "@/lib/store-data";
import { formatRupiah } from "@/lib/shipping";
import { CheckIcon, CopyIcon, TagIcon } from "./icons";

interface VoucherBannerProps {
  title: string;
  description: string;
  copyLabel: string;
  copiedLabel: string;
}

export function VoucherBanner({
  title,
  description,
  copyLabel,
  copiedLabel,
}: VoucherBannerProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Fallback gracefully if clipboard API unavailable
    }
    setCopiedCode(code);
    window.setTimeout(() => {
      setCopiedCode((current) => (current === code ? null : current));
    }, 2000);
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-primary/20 bg-surface-sage p-6 sm:p-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <TagIcon className="h-3.5 w-3.5" />
            Promo Eksklusif D2C
          </span>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
          {VOUCHERS.map((voucher) => {
            const isCopied = copiedCode === voucher.code;
            return (
              <div
                key={voucher.code}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-xs"
              >
                <div>
                  <p className="font-mono text-sm font-bold tracking-wide text-primary">
                    {voucher.code}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-foreground">
                    {voucher.title}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Min. belanja {formatRupiah(voucher.minSubtotal)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(voucher.code)}
                  className={`mt-4 inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    isCopied
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface-sage text-primary hover:bg-primary hover:text-primary-foreground"
                  }`}
                >
                  {isCopied ? (
                    <>
                      <CheckIcon className="h-3.5 w-3.5" />
                      {copiedLabel}
                    </>
                  ) : (
                    <>
                      <CopyIcon className="h-3.5 w-3.5" />
                      {copyLabel}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
