"use client";

import { useEffect, useState } from "react";

/** Id kartu info toko yang diamati; bar ringkas muncul begitu kartu itu tertutup bar ini. */
export const STORE_HERO_ID = "toko-hero";

/**
 * Bar ringkas toko (design-system §6.8): turun dari atas saat kartu info toko tergulir keluar, dengan tab
 * kategori menempel di bawahnya. Hanya pengulang visual (judul asli tetap h1 di kepala toko), jadi aria-hidden.
 */
export function StickyStoreBar({ name, isOpen }: { name: string; isOpen: boolean }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const hero = document.getElementById(STORE_HERO_ID);
    if (!hero) return;
    // -56px = tinggi bar: bar muncul tepat saat bagian bawah kartu masuk ke bawah bar.
    const observer = new IntersectionObserver(([e]) => setShown(!e.isIntersecting), {
      rootMargin: "-56px 0px 0px 0px",
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      aria-hidden
      data-shown={shown}
      className={`fixed inset-x-0 top-0 z-40 transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-none ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-full opacity-0"
      }`}
    >
      {/* h-14 termasuk garis bawah, jadi tab kategori (sticky top-14) menempel pas di bawahnya. */}
      <div className="h-14 border-b border-line bg-cream-50/95 backdrop-blur-md">
        <div className="mx-auto flex h-full w-full max-w-3xl items-center justify-between gap-3 px-4 lg:max-w-6xl">
          <p className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-green-900 font-display text-lg font-extrabold text-cream-50">
              {name.trim().charAt(0).toUpperCase()}
            </span>
            <span className="truncate font-display text-lg font-bold text-green-900">{name}</span>
          </p>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
              isOpen ? "bg-success-bg text-success" : "bg-danger-bg text-danger"
            }`}
          >
            <span className={`size-2 rounded-full ${isOpen ? "bg-success" : "bg-danger"}`} />
            {isOpen ? "Buka" : "Tutup"}
          </span>
        </div>
      </div>
    </div>
  );
}
