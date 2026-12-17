"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, X } from "lucide-react";
import { MenuPhoto } from "@/components/pelanggan/menu-photo";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { QuantityStepper } from "@/components/pelanggan/quantity-stepper";
import { addLine, lineKey, setQuantity } from "@/lib/cart";
import type { CartLine } from "@/lib/cart";
import { flyToCart } from "@/lib/fly-to-cart";
import { formatRupiah } from "@/lib/format";
import type { MenuItem } from "@/lib/menu";
import { stockPhoto } from "@/lib/menu-stock";
import { writeCart } from "@/lib/use-cart";

/**
 * Kartu menu (design-system §6.2). Foto/placeholder persegi berukuran tetap di kiri, jadi kartu dengan &
 * tanpa foto sama tinggi. Seluruh kartu bisa diketuk untuk membuka detail (nama = tombol yang membentang
 * menutupi kartu); foto dan tombol Tambah/jumlah berada di atasnya sebagai aksi sendiri.
 * Menu tanpa pilihan: tombol + langsung menambah. Menu berpilihan: buka bottom sheet.
 */
export function MenuCard({
  item,
  category,
  cart,
  canOrder,
  onOpen,
}: {
  item: MenuItem;
  category: string;
  cart: CartLine[];
  canOrder: boolean;
  onOpen: () => void;
}) {
  const hasOptions = item.option_groups.length > 0;
  const plainKey = lineKey({ menuItemId: item.id, optionIds: [], note: "" });
  const plainQty = cart.find((l) => lineKey(l) === plainKey)?.quantity ?? 0;
  const inCart = cart.filter((l) => l.menuItemId === item.id).reduce((n, l) => n + l.quantity, 0);
  const soldOut = !item.is_available;
  const summary = item.description ?? item.option_groups.map((g) => g.name).join(" · ");
  const [viewing, setViewing] = useState(false);
  const photoSrc = item.image_url ?? stockPhoto(item.name, category);

  return (
    <article
      data-testid="menu-card"
      className={`group relative flex h-full gap-3 rounded-2xl border border-line bg-card p-3 shadow-card transition-[border-color,box-shadow] duration-200 ${
        soldOut ? "" : "hover:border-green-700/30 hover:shadow-md"
      }`}
    >
      <button
        type="button"
        onClick={() => setViewing(true)}
        aria-label={`Lihat foto ${item.name}`}
        className="relative z-10 shrink-0 self-start rounded-xl focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <MenuPhoto
          name={item.name}
          imageUrl={photoSrc}
          stock={!item.image_url}
          category={category}
          sizes="(min-width: 640px) 112px, 96px"
          className={`aspect-square size-24 rounded-xl sm:size-28 ${soldOut ? "grayscale" : ""}`}
        />
      </button>
      <Dialog open={viewing} onOpenChange={setViewing}>
        <DialogContent showCloseButton={false} aria-describedby={undefined} className="gap-0 overflow-hidden p-0 sm:max-w-lg">
          <div className="relative h-[min(70vh,32rem)] w-full bg-cream-100">
            <Image
              src={photoSrc}
              alt={item.image_url ? item.name : ""}
              fill
              sizes="(min-width: 640px) 512px, 100vw"
              // Foto unggahan pemilik sudah dikompres saat upload; hanya foto lokal yang dioptimasi Next.
              unoptimized={!photoSrc.startsWith("/")}
              className="object-contain"
            />
            {/* Tombol tutup sendiri: target sentuh 44 px dan tetap terlihat di atas foto terang/gelap. */}
            <DialogClose
              aria-label="Tutup"
              className="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-full bg-card/90 text-ink-900 shadow-md focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:outline-none"
            >
              <X className="size-5" aria-hidden />
            </DialogClose>
          </div>
          <div className="flex items-baseline justify-between gap-3 p-4">
            <DialogTitle className="text-lg font-semibold text-ink-900">{item.name}</DialogTitle>
            <p className="shrink-0 font-bold text-brown-700 tabular-nums">{formatRupiah(item.price)}</p>
          </div>
        </DialogContent>
      </Dialog>

      <div className={`flex min-w-0 flex-1 flex-col ${soldOut ? "opacity-60" : ""}`}>
        <h3 className="line-clamp-2 text-base leading-snug font-semibold text-ink-900 sm:text-lg">
          {/* Tombol detail membentang ke seluruh kartu lewat ::after; tetap terpisah dari tombol + agar tidak bersarang. */}
          <button
            type="button"
            onClick={onOpen}
            disabled={soldOut}
            className="text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-green-700 disabled:cursor-not-allowed"
          >
            {item.name}
          </button>
        </h3>
        {summary && <p className="mt-0.5 line-clamp-1 text-sm text-ink-600">{summary}</p>}
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="min-w-0">
            <p className="font-bold text-brown-700 tabular-nums">{formatRupiah(item.price)}</p>
            {hasOptions && inCart > 0 && (
              <p className="text-xs font-semibold text-green-700">{inCart} di keranjang</p>
            )}
          </div>
          {soldOut ? (
            <span className="rounded-full bg-muted-status-bg px-2.5 py-1 text-xs font-semibold text-muted-status">
              Habis
            </span>
          ) : !hasOptions && plainQty > 0 ? (
            <div className="relative z-10">
              <QuantityStepper
                value={plainQty}
                label={item.name}
                onChange={(q) => writeCart((lines) => setQuantity(lines, plainKey, q))}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                if (hasOptions) return onOpen();
                flyToCart(e.currentTarget);
                writeCart((lines) => addLine(lines, { menuItemId: item.id, optionIds: [], note: "", quantity: 1 }));
              }}
              disabled={!canOrder}
              aria-label={`Tambah ${item.name}`}
              className="relative z-10 inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-green-700 text-cream-50 shadow-sm transition-[transform,background-color] hover:bg-green-800 focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-90 disabled:bg-ink-600/30 disabled:shadow-none"
            >
              <Plus className="size-5" aria-hidden />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
