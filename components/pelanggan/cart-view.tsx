"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MenuPhoto } from "@/components/pelanggan/menu-photo";
import { QuantityStepper } from "@/components/pelanggan/quantity-stepper";
import { resolveCart, setQuantity } from "@/lib/cart";
import { formatRupiah } from "@/lib/format";
import type { Category } from "@/lib/menu";
import { stockPhoto } from "@/lib/menu-stock";
import { useCart, writeCart } from "@/lib/use-cart";

/** Keranjang (user-flows §5): daftar item dengan foto kecil, lalu total + "Lanjut pesan" yang menempel di bawah layar. */
export function CartView({ categories, isOpen }: { categories: Category[]; isOpen: boolean }) {
  const cart = useCart();
  const { lines, count, total, hasUnavailable } = resolveCart(cart, categories);
  const categoryOf = new Map(categories.flatMap((c) => c.items.map((i) => [i.id, c.name] as const)));

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-cream-100">
          <ShoppingBag className="size-8 text-brown-700" aria-hidden />
        </span>
        <p className="mt-1 text-lg font-bold text-green-900">Keranjang masih kosong</p>
        <p className="text-ink-600">Yuk pilih menu dulu.</p>
        <Button asChild className="mt-3 px-6">
          <Link href="/">Lihat menu</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <ul className="surface divide-y divide-line overflow-hidden rounded-2xl">
        <AnimatePresence initial={false}>
          {lines.map(({ key, line, item, options, subtotal, available }) => {
            const name = item?.name ?? "Menu tidak tersedia";
            const category = categoryOf.get(line.menuItemId) ?? "";
            return (
              <motion.li
                key={key}
                layout="position"
                exit={{ opacity: 0, height: 0, transition: { duration: 0.2 } }}
                data-testid="cart-line"
                className="flex gap-3 p-4"
              >
                <MenuPhoto
                  name={name}
                  imageUrl={item ? (item.image_url ?? stockPhoto(item.name, category)) : null}
                  stock={!item?.image_url}
                  category={category}
                  sizes="64px"
                  className={`aspect-square size-16 rounded-xl ${available ? "" : "grayscale"}`}
                />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-ink-900">{name}</p>
                      {options.length > 0 && <p className="text-sm text-ink-600">{options.map((o) => o.name).join(", ")}</p>}
                      {line.note && (
                        <p className="mt-1 inline-block rounded-md bg-brown-100 px-2 py-0.5 text-sm text-brown-700 italic">
                          “{line.note}”
                        </p>
                      )}
                      {!available && (
                        <p className="mt-1 text-sm font-semibold text-danger">Habis atau berubah. Hapus dari keranjang.</p>
                      )}
                    </div>
                    <p className="shrink-0 font-bold text-brown-700 tabular-nums">{available ? formatRupiah(subtotal) : "-"}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => writeCart((l) => setQuantity(l, key, 0))}
                      className="-ml-2 inline-flex h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-danger hover:bg-danger-bg focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:outline-none"
                    >
                      <Trash2 className="size-4" aria-hidden />
                      Hapus<span className="sr-only"> {name}</span>
                    </button>
                    {available && (
                      <QuantityStepper
                        value={line.quantity}
                        label={name}
                        min={1}
                        onChange={(q) => writeCart((l) => setQuantity(l, key, q))}
                      />
                    )}
                  </div>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      <Link
        href="/"
        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg px-1 font-semibold text-green-700 hover:text-green-900 focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:outline-none"
      >
        <Plus className="size-4" aria-hidden />
        Tambah menu lain
      </Link>

      {/* Ringkasan + aksi utama menempel di bawah layar (zona jempol). */}
      <div className="sticky bottom-0 -mx-4 mt-4 border-t border-line bg-cream-50/95 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:mx-0 sm:rounded-t-2xl sm:border-x">
        <div className="flex items-baseline justify-between">
          <span className="text-ink-600">
            Total <span className="text-sm">({count} item)</span>
          </span>
          <span data-testid="cart-total" className="font-display text-2xl font-extrabold text-green-900 tabular-nums">
            {formatRupiah(total)}
          </span>
        </div>
        <div className="mt-3">
          {!isOpen || hasUnavailable ? (
            <Button disabled className="w-full">
              {!isOpen ? "Toko sedang tutup" : "Hapus menu yang habis dulu"}
            </Button>
          ) : (
            <Button asChild className="w-full text-base font-bold">
              <Link href="/checkout">
                Lanjut pesan
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
