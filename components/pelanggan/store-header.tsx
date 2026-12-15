import { ArrowDown } from "lucide-react";
import Image from "next/image";
import { FoodStage } from "@/components/pelanggan/food-stage";
import { STORE_HERO_ID, StickyStoreBar } from "@/components/pelanggan/sticky-store-bar";
import type { StoreSettings } from "@/lib/menu";

const SERVICES = ["Makan di sini", "Bungkus", "Pesan dari HP"];

/** Hero sinematik: foto makanan beroverlay gelap, judul raksasa bertopeng, tagline serif miring emas, panggung foto 3D (P10, design-system §6.8). */
export function StoreHeader({ settings }: { settings: StoreSettings }) {
  const name = settings.store_name || "Rumah Makan Sipil";
  return (
    <header className="mb-2 lg:mb-4">
      <StickyStoreBar name={name} isOpen={settings.is_open} />
      <div id={STORE_HERO_ID} className="wave-bottom relative -mx-4 overflow-hidden bg-green-900 text-cream-50 lg:mx-0 lg:mt-4 lg:rounded-3xl">
        {/* Latar foto + overlay gelap (gaya hero fotografis). shortcut: unoptimized, file sudah dikompres. */}
        <Image src="/hero/geprek.jpg" alt="" fill priority unoptimized sizes="100vw" className="scale-110 object-cover opacity-40 blur-[3px]" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-green-900/60 via-green-900/85 to-green-900" />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60rem_30rem_at_90%_100%,rgb(168_106_50/0.35),transparent_60%)]" />

        <div className="relative grid gap-4 px-5 pt-6 pb-24 lg:grid-cols-[1.05fr_0.95fr] lg:grid-rows-[1fr_auto] lg:gap-x-6 lg:px-12 lg:pt-10 lg:pb-12">
          <div className="lg:self-end">
            <p
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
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
            </p>

            <p className="mask mt-7 text-xs font-semibold tracking-[0.4em] text-gold-300 lg:mt-10 lg:text-sm">
              <span>
                <i aria-hidden className="mr-3 inline-block h-px w-8 bg-gold-400 align-middle" />
                RUMAH MAKAN
              </span>
            </p>
            <h1 className="mask mt-1 font-display text-[length:clamp(5.5rem,31vw,8.5rem)] leading-[0.82] font-extrabold tracking-[-0.04em] text-cream-50 lg:text-[length:min(15rem,15vw)]">
              <span style={{ "--d": "0.12s" } as React.CSSProperties}>SIPIL</span>
            </h1>
            {settings.tagline && (
              <p className="mask mt-4 font-display text-2xl leading-tight font-bold text-gold-300 italic lg:text-4xl">
                <span style={{ "--d": "0.3s" } as React.CSSProperties}>{settings.tagline}</span>
              </p>
            )}

          </div>

          <FoodStage className="mx-auto h-[20rem] w-full max-w-sm lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-[32rem] lg:max-w-none" />

          <div className="lg:self-start">
            <ul aria-label="Layanan" className="flex flex-col gap-1 border-t border-white/20 pt-3 text-sm font-semibold lg:flex-row lg:gap-8">
              {SERVICES.map((label, i) => (
                <li key={label} className="flex items-baseline gap-2">
                  <span className="text-xs text-gold-300 tabular-nums">({String(i + 1).padStart(2, "0")})</span>
                  {label}
                </li>
              ))}
            </ul>
            <a
              href="#menu"
              className="mt-5 inline-flex h-12 items-center gap-2 rounded-full bg-gold-400 pr-2 pl-5 font-bold text-green-900 shadow-lg shadow-black/20 transition-transform hover:scale-[1.03] active:scale-95 focus-visible:ring-2 focus-visible:ring-cream-50 focus-visible:ring-offset-2 focus-visible:ring-offset-green-900 focus-visible:outline-none"
            >
              Lihat menu
              <span className="inline-flex size-8 items-center justify-center rounded-full bg-green-900 text-gold-300">
                <ArrowDown className="size-4" aria-hidden />
              </span>
            </a>
          </div>
        </div>

        <p aria-hidden className="absolute top-1/2 right-4 hidden -translate-y-1/2 rotate-180 text-[10px] font-semibold tracking-[0.35em] whitespace-nowrap text-cream-50/50 uppercase [writing-mode:vertical-rl] lg:block">
          Pesan dari HP · QRIS atau tunai
        </p>
      </div>
      {!settings.is_open && (
        <p role="status" className="mx-auto mt-4 max-w-md rounded-md bg-danger-bg px-4 py-3 text-center text-sm text-danger">
          Maaf, toko sedang tutup. Kamu tetap bisa melihat menu, dan pemesanan dibuka lagi saat toko buka.
        </p>
      )}
    </header>
  );
}
