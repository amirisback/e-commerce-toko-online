"use client";

import { useMemo, useState } from "react";
import { SHIPPING_DESTINATIONS } from "@/lib/store-data";
import {
  calculateShippingOptions,
  formatRupiah,
  formatWeight,
} from "@/lib/shipping";
import { MapPinIcon, TruckIcon } from "./icons";

interface ShippingCalculatorProps {
  weightGrams: number;
  title?: string;
}

export function ShippingCalculator({
  weightGrams,
  title = "Estimasi Ongkir Cepat",
}: ShippingCalculatorProps) {
  const [destinationId, setDestinationId] = useState(
    SHIPPING_DESTINATIONS[0].id
  );

  const options = useMemo(
    () => calculateShippingOptions(destinationId, weightGrams),
    [destinationId, weightGrams]
  );

  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TruckIcon className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        </div>
        <span className="rounded-full bg-surface-sage px-2.5 py-0.5 text-xs font-medium text-primary tabular-nums">
          Berat: {formatWeight(weightGrams)}
        </span>
      </div>

      <div className="mt-3 relative">
        <MapPinIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <label htmlFor="quick-shipping-city" className="sr-only">
          Kota tujuan pengiriman
        </label>
        <select
          id="quick-shipping-city"
          value={destinationId}
          onChange={(event) => setDestinationId(event.target.value)}
          className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground focus:border-primary focus:outline-none"
        >
          {SHIPPING_DESTINATIONS.map((dest) => (
            <option key={dest.id} value={dest.id}>
              {dest.city} — {dest.province}
            </option>
          ))}
        </select>
      </div>

      <ul className="mt-3 divide-y divide-border text-sm">
        {options.slice(0, 4).map((option) => (
          <li
            key={option.courierId}
            className="flex items-center justify-between gap-2 py-2.5"
          >
            <div>
              <p className="font-medium text-foreground">
                {option.serviceName}
              </p>
              <p className="text-xs text-muted-foreground">
                Est. {option.etaDays} · {option.chargeableWeightKg} kg
              </p>
            </div>
            <span className="shrink-0 font-semibold text-primary tabular-nums">
              {formatRupiah(option.cost)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
