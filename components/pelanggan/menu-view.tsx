"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { CartBar } from "@/components/pelanggan/cart-bar";
import { DesktopCartPanel } from "@/components/pelanggan/desktop-cart-panel";
import { MenuCard } from "@/components/pelanggan/menu-card";
import { OptionSheet } from "@/components/pelanggan/option-sheet";
import { PromoCarousel } from "@/components/pelanggan/promo-carousel";
import { addLine, resolveCart } from "@/lib/cart";
import { flyToCart } from "@/lib/fly-to-cart";
import type { Category, MenuItem, StoreSettings } from "@/lib/menu";
import { useCart, writeCart } from "@/lib/use-cart";

export function MenuView({
  categories,
  settings,
  featuredIds,
}: {
  categories: Category[];
  settings: StoreSettings;
  featuredIds: string[];
}) {
  const isOpen = settings.is_open;
  const cart = useCart();
  const { count, total } = resolveCart(cart, categories);
  const [selected, setSelected] = useState<{ item: MenuItem; category: string } | null>(null);
  const [active, setActive] = useState(categories[0]?.id);

  // Tab aktif digulirkan ke tengah bar (hanya horizontal, agar halaman tidak ikut bergulir).
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = navRef.current;
    const el = nav?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!nav || !el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    nav.scrollTo({ left: el.offsetLeft - (nav.clientWidth - el.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  }, [active]);

  // Tab kategori aktif mengikuti section yang sedang terlihat.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible) setActive(visible.target.id.replace("kategori-", ""));
      },
      { rootMargin: "-130px 0px -60% 0px" },
    );
    categories.forEach((c) => {
      const el = document.getElementById(`kategori-${c.id}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [categories]);

  // Menu unggulan yang Habis tidak dipromosikan di banner.
  const featured = featuredIds.flatMap((id) =>
    categories.flatMap((c) =>
      c.items.filter((item) => item.id === id && item.is_available).map((item) => ({ item, category: c.name })),
    ),
  );
  // Sama dengan kartu menu: tanpa pilihan langsung masuk keranjang, berpilihan buka bottom sheet.
  const pick = (item: MenuItem, category: string, from?: Element) => {
    if (item.option_groups.length > 0) return setSelected({ item, category });
    if (from) flyToCart(from);
    writeCart((lines) => addLine(lines, { menuItemId: item.id, optionIds: [], note: "", quantity: 1 }));
  };

  return (
    <>
      <PromoCarousel settings={settings} featured={featured} canOrder={isOpen} onPick={pick} />
      <div id="menu" className="scroll-mt-14 lg:flex lg:items-start lg:gap-8">
        <div className="min-w-0 flex-1">
          <nav
            ref={navRef}
            aria-label="Kategori menu"
            className="sticky top-14 z-30 -mx-4 flex gap-1.5 overflow-x-auto border-b border-line bg-cream-50/95 px-4 py-2 backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((c) => {
              const current = active === c.id;
              return (
                <a
                  key={c.id}
                  href={`#kategori-${c.id}`}
                  aria-current={current ? "true" : undefined}
                  className={`relative inline-flex h-11 shrink-0 items-center rounded-full px-5 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 focus-visible:outline-none ${
                    current ? "text-cream-50" : "text-ink-600 hover:bg-cream-100 hover:text-ink-900"
                  }`}
                >
                  {current && (
                    <motion.span
                      layoutId="kategori-aktif"
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-green-700"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                  <span className="relative">{c.name}</span>
                </a>
              );
            })}
          </nav>

          {categories.map((c) => (
            <section key={c.id} id={`kategori-${c.id}`} aria-labelledby={`judul-${c.id}`} className="scroll-mt-32 pt-8">
              <div className="mb-4 flex items-baseline justify-between gap-3">
                <h2 id={`judul-${c.id}`} className="font-display text-2xl leading-tight font-extrabold text-green-900 sm:text-3xl">
                  {c.name}
                </h2>
                <span className="text-sm text-ink-600 tabular-nums">{c.items.length} menu</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {c.items.map((item) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    category={c.name}
                    cart={cart}
                    canOrder={isOpen}
                    onOpen={() => setSelected({ item, category: c.name })}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="sticky top-20 hidden lg:block lg:w-80 lg:shrink-0">
          <DesktopCartPanel categories={categories} isOpen={isOpen} />
        </aside>
      </div>

      {selected && (
        <OptionSheet
          key={selected.item.id}
          item={selected.item}
          category={selected.category}
          canOrder={isOpen}
          onClose={() => setSelected(null)}
        />
      )}
      <CartBar count={count} total={total} />
    </>
  );
}
