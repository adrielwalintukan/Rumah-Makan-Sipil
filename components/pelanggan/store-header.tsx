import Image from "next/image";
import { CreditCard, Utensils } from "lucide-react";
import { STORE_HERO_ID, StickyStoreBar } from "@/components/pelanggan/sticky-store-bar";
import type { StoreSettings } from "@/lib/menu";

/**
 * Kepala toko (design-system §6.8): foto sampul dari menu yang benar-benar dijual, lalu kartu info yang
 * menumpuk di tepi bawahnya (nama toko dari pengaturan, tagline, status buka, layanan). Ringkas agar menu
 * pertama sudah terlihat di layar pertama HP.
 */
export function StoreHeader({ settings }: { settings: StoreSettings }) {
  const name = settings.store_name || "Rumah Makan Sipil";
  return (
    <header className="mb-2">
      <StickyStoreBar name={name} isOpen={settings.is_open} />

      <div className="relative -mx-4 h-36 overflow-hidden bg-green-900 sm:h-48 lg:mx-0 lg:mt-4 lg:h-60 lg:rounded-3xl">
        {/* Foto stok menu Nasi Campur (public/menu); ganti dengan foto warung asli bila sudah ada. */}
        <Image
          src="/menu/nasi-campur.jpg"
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1152px) 1152px, 100vw"
          className="object-cover object-[50%_60%]"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-green-900/45 via-green-900/5 to-transparent" />
      </div>

      <div
        id={STORE_HERO_ID}
        className="surface relative -mt-10 rounded-2xl p-4 sm:mx-4 sm:-mt-14 sm:p-5 lg:mx-8 lg:max-w-2xl lg:p-6"
      >
        <div className="flex items-center gap-3 sm:gap-4">
          <span
            aria-hidden
            className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-green-900 font-display text-3xl font-extrabold text-cream-50 sm:size-16 sm:text-4xl"
          >
            {name.trim().charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="font-display text-[1.625rem] leading-tight font-extrabold tracking-tight text-green-900 sm:text-3xl lg:text-4xl">
              {name}
            </h1>
            {settings.tagline && <p className="mt-0.5 text-ink-600 sm:text-lg">{settings.tagline}</p>}
          </div>
        </div>

        <ul aria-label="Info toko" className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <li
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-bold ${
              settings.is_open ? "bg-success-bg text-success" : "bg-danger-bg text-danger"
            }`}
          >
            <span aria-hidden className="relative flex size-2">
              {settings.is_open && (
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
              )}
              <span className={`relative inline-flex size-2 rounded-full ${settings.is_open ? "bg-success" : "bg-danger"}`} />
            </span>
            {settings.is_open ? "Buka" : "Tutup"}
          </li>
          <li className="inline-flex items-center gap-1.5 font-medium text-ink-600">
            <Utensils className="size-4 text-brown-700" aria-hidden />
            Makan di sini · Bungkus
          </li>
          <li className="inline-flex items-center gap-1.5 font-medium text-ink-600">
            <CreditCard className="size-4 text-brown-700" aria-hidden />
            QRIS atau tunai
          </li>
        </ul>
      </div>

      {!settings.is_open && (
        <p role="status" className="mt-3 rounded-xl bg-danger-bg px-4 py-3 text-sm font-medium text-danger sm:mx-4 lg:mx-8 lg:max-w-2xl">
          Maaf, toko sedang tutup. Kamu tetap bisa melihat menu, dan pemesanan dibuka lagi saat toko buka.
        </p>
      )}
    </header>
  );
}
