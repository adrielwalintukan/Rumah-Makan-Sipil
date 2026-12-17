import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { CartView } from "@/components/pelanggan/cart-view";
import { getMenu } from "@/lib/menu";

export const metadata: Metadata = { title: "Keranjang · Rumah Makan Sipil" };

export function CartSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat keranjang"
      className="flex flex-col gap-4 animate-pulse"
    >
      {/* 3 baris item keranjang */}
      <div className="divide-y divide-line surface rounded-2xl">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex flex-col gap-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-2 min-w-0 flex-1">
                <div className="h-5 w-40 rounded bg-cream-100" />
                <div className="h-4 w-24 rounded bg-cream-100" />
              </div>
              <div className="h-5 w-20 rounded bg-cream-100" />
            </div>
            <div className="flex items-center justify-between pt-1">
              <div className="h-8 w-16 rounded bg-cream-100" />
              <div className="h-8 w-24 rounded bg-cream-100" />
            </div>
          </div>
        ))}
      </div>

      {/* Kartu total */}
      <div className="flex items-center justify-between surface rounded-2xl p-4">
        <div className="h-5 w-16 rounded bg-cream-100" />
        <div className="h-6 w-24 rounded bg-cream-100" />
      </div>

      {/* Tombol aksi bawah */}
      <div className="flex flex-col gap-2">
        <div className="h-11 w-full rounded-md bg-cream-100" />
        <div className="h-11 w-full rounded-md bg-cream-100" />
      </div>
    </div>
  );
}

export default function CartPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 pt-4 sm:pt-6">
      <div className="mb-4 flex items-center gap-3">
        <Link
          href="/"
          aria-label="Kembali ke menu"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink-900 transition hover:bg-cream-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <h1 className="font-display text-2xl font-bold text-green-900 sm:text-3xl">Keranjang</h1>
      </div>
      <Suspense fallback={<CartSkeleton />}>
        <Cart />
      </Suspense>
    </main>
  );
}

async function Cart() {
  // Harga & status Habis dicocokkan ulang dengan menu terbaru.
  const { categories, settings } = await getMenu();
  return <CartView categories={categories} isOpen={settings.is_open} />;
}
