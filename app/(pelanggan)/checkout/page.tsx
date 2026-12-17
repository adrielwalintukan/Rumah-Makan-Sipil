import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { CheckoutForm } from "@/components/pelanggan/checkout-form";
import { getMenu } from "@/lib/menu";

export const metadata: Metadata = { title: "Konfirmasi Pesanan · Rumah Makan Sipil" };

export function CheckoutSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat formulir checkout"
      className="flex animate-pulse flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start lg:gap-6"
    >
      <div className="flex flex-col gap-4">
        {/* 1. Opsi jenis pesanan (Makan di sini / Bungkus) */}
        <div className="surface flex flex-col gap-4 rounded-2xl p-5">
          <div className="h-5 w-40 rounded bg-cream-100" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-24 rounded-xl bg-cream-100" />
            <div className="h-24 rounded-xl bg-cream-100" />
          </div>
        </div>

        {/* 2. Kolom nama dan WhatsApp */}
        <div className="surface flex flex-col gap-4 rounded-2xl p-5">
          <div className="h-5 w-32 rounded bg-cream-100" />
          {Array.from({ length: 2 }, (_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="h-4 w-36 rounded bg-cream-100" />
              <div className="h-3 w-52 rounded bg-cream-100" />
              <div className="h-12 w-full rounded-xl bg-cream-100" />
            </div>
          ))}
        </div>

        {/* 3. Opsi metode pembayaran (QRIS / Cash) */}
        <div className="surface flex flex-col gap-3 rounded-2xl p-5">
          <div className="h-5 w-28 rounded bg-cream-100" />
          <div className="h-[4.5rem] rounded-xl bg-cream-100" />
          <div className="h-[4.5rem] rounded-xl bg-cream-100" />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {/* 4. Ringkasan pesanan */}
        <div className="surface flex flex-col gap-3 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div className="h-5 w-40 rounded bg-cream-100" />
            <div className="h-4 w-12 rounded bg-cream-100" />
          </div>
          {Array.from({ length: 2 }, (_, i) => (
            <div key={i} className="flex items-center justify-between border-t border-line pt-3">
              <div className="h-4 w-32 rounded bg-cream-100" />
              <div className="h-4 w-16 rounded bg-cream-100" />
            </div>
          ))}
        </div>

        {/* 5. Total dan tombol kirim pesanan */}
        <div className="flex flex-col gap-3 rounded-2xl border border-line p-5">
          <div className="flex items-center justify-between">
            <div className="h-4 w-28 rounded bg-cream-100" />
            <div className="h-7 w-28 rounded bg-cream-100" />
          </div>
          <div className="h-14 w-full rounded-md bg-cream-100" />
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 pt-4 sm:pt-6 lg:max-w-5xl">
      <div className="mb-4 flex items-center gap-3">
        <Link
          href="/keranjang"
          aria-label="Kembali ke keranjang"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink-900 transition hover:bg-cream-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <h1 className="font-display text-2xl font-bold text-green-900 sm:text-3xl">Konfirmasi Pesanan</h1>
      </div>

      <Suspense fallback={<CheckoutSkeleton />}>
        <Checkout />
      </Suspense>
    </main>
  );
}

async function Checkout() {
  const { categories, settings } = await getMenu();
  return <CheckoutForm categories={categories} isOpen={settings.is_open} />;
}
