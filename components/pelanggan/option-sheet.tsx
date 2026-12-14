"use client";

import { useRef, useState } from "react";
import { animate, motion, useDragControls, useMotionValue } from "motion/react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { MenuPhoto } from "@/components/pelanggan/menu-photo";
import { QuantityStepper } from "@/components/pelanggan/quantity-stepper";
import { MAX_NOTE, addLine, isSelectionValid, unitPrice } from "@/lib/cart";
import { flyToCart } from "@/lib/fly-to-cart";
import { formatRupiah } from "@/lib/format";
import type { MenuItem } from "@/lib/menu";
import { stockPhoto } from "@/lib/menu-stock";
import { writeCart } from "@/lib/use-cart";

/** Jarak (px) atau kecepatan (px/dtk) tarikan ke bawah yang menutup sheet. */
const CLOSE_OFFSET = 110;
const CLOSE_VELOCITY = 600;

/**
 * Bottom sheet detail & pilihan menu (design-system §6.3). Dipasang dengan key per menu agar state reset.
 * Tutup lewat tombol, Esc, ketuk latar, atau tarik pegangan ke bawah; `onClose` dipanggil setelah animasi
 * keluar selesai (saat fokus dikembalikan).
 */
export function OptionSheet({
  item,
  category,
  canOrder,
  onClose,
}: {
  item: MenuItem;
  category: string;
  canOrder: boolean;
  onClose: () => void;
}) {
  const [open, setOpen] = useState(true);
  const [optionIds, setOptionIds] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [quantity, setQuantity] = useState(1);
  const addRef = useRef<HTMLButtonElement>(null);
  const dragControls = useDragControls();
  const y = useMotionValue(0);

  const valid = isSelectionValid(item, optionIds);
  const price = unitPrice(item, optionIds) * quantity;

  function toggle(groupId: string, optionId: string, single: boolean) {
    const group = item.option_groups.find((g) => g.id === groupId)!;
    const groupIds = group.options.map((o) => o.id);
    setOptionIds((ids) => {
      if (single) return [...ids.filter((id) => !groupIds.includes(id)), optionId];
      return ids.includes(optionId) ? ids.filter((id) => id !== optionId) : [...ids, optionId];
    });
  }

  function add() {
    if (addRef.current) flyToCart(addRef.current);
    writeCart((lines) => addLine(lines, { menuItemId: item.id, optionIds, note, quantity }));
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        onCloseAutoFocus={onClose}
        className="mx-auto w-full max-w-lg gap-0 border-0 bg-transparent p-0 shadow-none"
      >
        <motion.div
          drag="y"
          dragListener={false}
          dragControls={dragControls}
          dragConstraints={{ top: 0 }}
          dragElastic={{ top: 0, bottom: 1 }}
          dragMomentum={false}
          style={{ y }}
          onDragEnd={(_, info) => {
            if (info.offset.y > CLOSE_OFFSET || info.velocity.y > CLOSE_VELOCITY) setOpen(false);
            else animate(y, 0, { type: "spring", stiffness: 500, damping: 40 });
          }}
          className="flex max-h-[90dvh] flex-col overflow-hidden rounded-t-3xl bg-cream-50 shadow-sheet"
        >
          {/* Pegangan tarik: area 28 px penuh lebar, hanya ini yang memulai drag agar isi tetap bisa digulir. */}
          <div
            aria-hidden
            onPointerDown={(e) => dragControls.start(e)}
            className="flex h-7 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing"
          >
            <span className="h-1.5 w-10 rounded-full bg-ink-600/25" />
          </div>

          <div className="overflow-y-auto overscroll-contain px-4 pb-4">
            <div className="relative">
              <MenuPhoto
                name={item.name}
                imageUrl={item.image_url ?? stockPhoto(item.name, category)}
                stock={!item.image_url}
                category={category}
                sizes="(min-width: 512px) 480px, 100vw"
                className="aspect-[16/9] w-full rounded-2xl"
              />
              <SheetClose
                aria-label="Tutup"
                className="absolute top-2.5 right-2.5 inline-flex size-11 items-center justify-center rounded-full bg-card/90 text-ink-900 shadow-md focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:outline-none"
              >
                <X className="size-5" aria-hidden />
              </SheetClose>
            </div>

            <div className="mt-4 flex items-start justify-between gap-3">
              <SheetTitle className="font-display text-2xl leading-tight font-extrabold text-green-900">{item.name}</SheetTitle>
              <SheetDescription className="shrink-0 pt-1 text-lg font-bold text-brown-700 tabular-nums">
                {formatRupiah(item.price)}
              </SheetDescription>
            </div>
            {item.description && <p className="mt-1 text-ink-600">{item.description}</p>}

            {item.option_groups.map((group) => {
              const single = group.type === "single";
              const satisfied = group.options.some((o) => optionIds.includes(o.id));
              return (
                <fieldset key={group.id} className="mt-6">
                  <legend className="flex w-full items-center justify-between gap-2 font-semibold text-ink-900">
                    {group.name}
                    {group.required ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors ${
                          satisfied ? "bg-success-bg text-success" : "bg-warning-bg text-warning"
                        }`}
                      >
                        {satisfied && <Check className="size-3.5" aria-hidden />}
                        Wajib
                      </span>
                    ) : (
                      <span className="rounded-full bg-muted-status-bg px-2.5 py-0.5 text-xs font-medium text-muted-status">
                        {single ? "Opsional" : "Boleh lebih dari satu"}
                      </span>
                    )}
                  </legend>
                  <div className="mt-2 flex flex-col gap-2">
                    {group.options.map((option) => (
                      <label
                        key={option.id}
                        className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line bg-card px-3.5 transition-colors has-checked:border-green-700 has-checked:bg-green-50 has-focus-visible:ring-2 has-focus-visible:ring-green-700 has-disabled:cursor-not-allowed has-disabled:opacity-50"
                      >
                        <input
                          type={single ? "radio" : "checkbox"}
                          name={group.id}
                          checked={optionIds.includes(option.id)}
                          disabled={!option.is_available}
                          onChange={() => toggle(group.id, option.id, single)}
                          className="size-5 shrink-0 accent-green-700 focus-visible:outline-none"
                        />
                        <span className="flex-1 font-medium text-ink-900">{option.name}</span>
                        <span className="text-sm text-ink-600 tabular-nums">
                          {!option.is_available
                            ? "Habis"
                            : option.price_delta > 0
                              ? `+${formatRupiah(option.price_delta)}`
                              : ""}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              );
            })}

            <label className="mt-6 block">
              <span className="font-semibold text-ink-900">Catatan</span>
              <span className="text-sm text-ink-600"> (opsional)</span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={MAX_NOTE}
                rows={2}
                placeholder="Contoh: tidak pedas, tanpa sayur"
                className="mt-2 w-full resize-none rounded-xl border border-line bg-card px-3.5 py-2.5 text-base outline-none placeholder:text-ink-600/70 focus:border-green-700 focus:ring-3 focus:ring-green-100"
              />
            </label>

            <div className="mt-4 flex items-center justify-between">
              <span className="font-semibold text-ink-900">Jumlah</span>
              <QuantityStepper value={quantity} onChange={setQuantity} label={item.name} min={1} />
            </div>
          </div>

          <div className="border-t border-line bg-card px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <Button ref={addRef} className="w-full text-base font-bold" disabled={!valid || !canOrder || !item.is_available} onClick={add}>
              {!canOrder ? "Toko sedang tutup" : `Tambah · ${formatRupiah(price)}`}
            </Button>
          </div>
        </motion.div>
      </SheetContent>
    </Sheet>
  );
}
