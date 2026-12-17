"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { formatRupiah } from "@/lib/format";

/**
 * Bar keranjang mengambang (design-system §6.4); muncul dengan pegas saat item pertama masuk dan jumlahnya
 * berdenyut tiap bertambah. `data-cart-target` = tujuan animasi "masuk keranjang".
 */
export function CartBar({ count, total }: { count: number; total: number }) {
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          key="cart-bar"
          initial={{ y: 96, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 96, opacity: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
        >
          <Link
            href="/keranjang"
            data-cart-target
            className="mx-auto flex h-14 max-w-3xl items-center gap-3 rounded-2xl bg-green-900 pr-4 pl-3 text-cream-50 shadow-sheet transition-transform focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.98]"
          >
            <span className="relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10">
              <ShoppingBag className="size-5" aria-hidden />
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="text-xs text-green-100">
                <motion.span
                  key={count}
                  initial={{ scale: 1.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 600, damping: 18 }}
                  className="inline-block font-bold text-cream-50"
                >
                  {count}
                </motion.span>{" "}
                item
              </span>
              {/* Pemisah hanya untuk pembaca layar: dua baris visual dibaca "1 item · Rp5.000". */}
              <span className="sr-only"> · </span>
              <span className="font-bold whitespace-nowrap tabular-nums">{formatRupiah(total)}</span>
            </span>
            <span className="ml-auto inline-flex items-center gap-1.5 text-sm font-bold whitespace-nowrap">
              Lihat keranjang
              <ArrowRight className="size-4" aria-hidden />
            </span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
