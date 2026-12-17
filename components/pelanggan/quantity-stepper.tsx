"use client";

import { Minus, Plus } from "lucide-react";
import { MAX_QUANTITY } from "@/lib/cart";

export function QuantityStepper({
  value,
  onChange,
  label,
  min = 0,
}: {
  value: number;
  onChange: (value: number) => void;
  /** Nama barang, untuk label pembaca layar. */
  label: string;
  min?: number;
}) {
  const btn =
    "inline-flex size-11 items-center justify-center rounded-full border border-green-700/40 bg-card text-green-700 transition-[transform,background-color] hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:outline-none active:scale-90 disabled:opacity-40";
  return (
    <div className="flex items-center gap-0.5" role="group" aria-label={`Jumlah ${label}`}>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Kurangi ${label}`}
      >
        <Minus className="size-4" />
      </button>
      <span key={value} className="bump w-7 text-center font-bold text-ink-900 tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QUANTITY}
        aria-label={`Tambah ${label}`}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
