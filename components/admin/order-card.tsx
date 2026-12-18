"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Ban,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  RotateCcw,
  ShoppingBag,
  Utensils,
  X,
} from "lucide-react";
import type { AdminOrder, AdminOrderAction } from "@/lib/admin-orders";
import { formatDailyNumber, formatRelativeTime, formatRupiah } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface OrderCardProps {
  order: AdminOrder;
  isNew?: boolean;
  onOrderUpdated?: (updatedOrder: AdminOrder) => void;
}

const PRESET_CANCEL_REASONS = [
  "Bahan habis",
  "Pelanggan membatalkan",
  "Pesanan iseng/fiktif",
  "Toko tutup",
];

/** Garis kiri 4 px = status bayar (design-system §6.6). */
const PAYMENT_EDGE: Record<AdminOrder["payment_status"], string> = {
  lunas: "border-l-success",
  menunggu_verifikasi: "border-l-warning",
  belum_bayar: "border-l-danger",
};

/** Aksi masak utama per status (penuh lebar, 48 px, zona jempol). */
const COOK_ACTION: Partial<
  Record<AdminOrder["status"], { action: AdminOrderAction; label: string; icon: typeof Flame; arrow: boolean }>
> = {
  baru: { action: "mulai_masak", label: "Mulai Masak", icon: Flame, arrow: true },
  dimasak: { action: "siap", label: "Siap Diambil", icon: CheckCircle2, arrow: true },
  siap: { action: "selesai", label: "Selesai", icon: Check, arrow: false },
};

function PaymentPill({ order }: { order: AdminOrder }) {
  const method = order.payment_method === "qris" ? "QRIS" : "Cash";
  const { tone, icon: Icon, label } =
    order.payment_status === "lunas"
      ? { tone: "bg-success-bg text-success", icon: BadgeCheck, label: "Lunas" }
      : order.payment_status === "menunggu_verifikasi"
        ? { tone: "bg-warning-bg text-warning", icon: Clock, label: "Perlu Verifikasi" }
        : { tone: "bg-danger-bg text-danger", icon: AlertCircle, label: "Belum Bayar" };

  return (
    <span className="inline-flex min-w-0 flex-wrap items-center gap-1.5 text-xs font-semibold">
      <span className="rounded-full border border-line bg-card px-2 py-0.5 font-bold text-ink-600">{method}</span>
      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${tone}`}>
        <Icon className="size-3.5" aria-hidden />
        <span>{label}</span>
      </span>
    </span>
  );
}

export function OrderCard({ order, isNew, onOrderUpdated }: OrderCardProps) {
  const [loadingAction, setLoadingAction] = React.useState<AdminOrderAction | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = React.useState(false);
  const [cancelReason, setCancelReason] = React.useState("");

  const isDineIn = order.order_type === "dine_in";
  const dailyNum = formatDailyNumber(order.daily_number);
  const busy = loadingAction !== null;
  const cook = COOK_ACTION[order.status];
  const canCancel = order.status !== "selesai" && order.status !== "batal";

  const handleAction = async (action: AdminOrderAction, reason?: string) => {
    setActionError(null);
    setLoadingAction(action);

    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, cancel_reason: reason || null }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memproses aksi pesanan.");
      }

      if (data.order && onOrderUpdated) {
        onOrderUpdated(data.order);
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoadingAction(null);
      setIsCancelDialogOpen(false);
    }
  };

  const handleConfirmCancel = (e: React.FormEvent) => {
    e.preventDefault();
    handleAction("batal", cancelReason);
  };

  return (
    <div
      data-testid="admin-order-card"
      className={`flex flex-col overflow-hidden rounded-lg border border-l-4 border-line bg-card shadow-card transition-shadow ${PAYMENT_EDGE[order.payment_status]} ${
        isNew ? "ring-2 ring-info/50 ring-offset-2 ring-offset-cream-50" : ""
      }`}
    >
      {/* Kepala: nomor antrean + nama, lalu waktu & tipe pesanan. Batal = ikon di pojok (jarang dipakai, selalu dikonfirmasi). */}
      <div className="flex items-start gap-1 pt-3 pr-1.5 pb-2.5 pl-3.5">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="shrink-0 font-display text-[1.625rem] leading-none font-bold tracking-tight text-green-900 tabular-nums">
              {dailyNum}
            </span>
            <span className="min-w-0 truncate text-base font-bold text-ink-900" title={order.customer_name}>
              {order.customer_name}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-ink-600">
            {isNew && <span className="rounded-full bg-info-bg px-2 py-0.5 font-bold text-info">Baru masuk</span>}
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden />
              <span suppressHydrationWarning>{formatRelativeTime(order.created_at)}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
                isDineIn ? "bg-cream-100 text-ink-900" : "bg-brown-100 text-brown-700"
              }`}
            >
              {isDineIn ? <Utensils className="size-3.5" aria-hidden /> : <ShoppingBag className="size-3.5" aria-hidden />}
              <span>{isDineIn ? "Makan di sini" : "Bungkus"}</span>
            </span>
          </div>
        </div>
        {canCancel && (
          <button
            type="button"
            onClick={() => {
              setCancelReason("");
              setIsCancelDialogOpen(true);
            }}
            disabled={busy}
            aria-label={`Batalkan pesanan ${dailyNum}`}
            title="Batalkan pesanan"
            className="-mt-1.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-danger-bg hover:text-danger focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:outline-none disabled:opacity-50"
          >
            <Ban className="size-5" aria-hidden />
          </button>
        )}
      </div>

      {/* Item pesanan */}
      <ul className="flex flex-1 flex-col gap-2 border-t border-dashed border-line px-3.5 py-3">
        {order.order_items && order.order_items.length > 0 ? (
          order.order_items.map((item) => {
            const options = item.options ?? [];
            return (
              <li key={item.id} className="text-sm">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="min-w-0 font-semibold text-ink-900">
                    <span className="mr-1 font-bold text-green-800 tabular-nums">{item.quantity}×</span>
                    {item.name}
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-ink-600 tabular-nums">
                    {formatRupiah(item.subtotal)}
                  </span>
                </div>
                {options.length > 0 && (
                  <p className="mt-0.5 pl-5 text-xs text-ink-600">
                    {options.map((o) => (o.price_delta > 0 ? `${o.name} +${formatRupiah(o.price_delta)}` : o.name)).join(", ")}
                  </p>
                )}
                {item.note && (
                  <p className="mt-1 ml-5 break-words rounded-md bg-brown-100 px-2 py-1 text-sm text-brown-700">
                    &ldquo;{item.note}&rdquo;
                  </p>
                )}
              </li>
            );
          })
        ) : (
          <li className="text-xs text-ink-600 italic">Memuat item pesanan...</li>
        )}
      </ul>

      {/* Total + status bayar */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-line bg-cream-50 px-3.5 py-2.5">
        <span className="text-base font-bold text-brown-700 tabular-nums">{formatRupiah(order.total)}</span>
        <PaymentPill order={order} />
      </div>

      {actionError && (
        <div
          role="alert"
          className="mx-3 mt-3 flex items-start justify-between gap-2 rounded-md border border-danger/30 bg-danger-bg px-2.5 py-2 text-xs font-medium text-danger"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Tutup pesan error"
            className="-m-2 inline-flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-danger/10"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        </div>
      )}

      {/* Aksi: bayar (44 px) di atas, aksi masak utama (48 px) paling bawah */}
      <div className="flex flex-col gap-2 p-3">
        {order.payment_status !== "lunas" && (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="accent"
              onClick={() => handleAction("tandai_lunas")}
              disabled={busy}
              className="h-11 min-w-fit flex-1 px-3 text-sm font-bold"
            >
              {loadingAction === "tandai_lunas" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <BadgeCheck className="size-4" aria-hidden />
              )}
              <span>Tandai Lunas</span>
            </Button>

            {order.payment_status === "menunggu_verifikasi" && (
              <Button
                type="button"
                variant="outline"
                onClick={() => handleAction("pembayaran_belum_masuk")}
                disabled={busy}
                title="Kembalikan status bayar ke Belum Bayar jika uang belum masuk"
                className="h-11 min-w-fit flex-1 border-warning/40 bg-warning-bg px-3 text-sm font-semibold text-warning hover:bg-warning/15 hover:text-warning"
              >
                {loadingAction === "pembayaran_belum_masuk" ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <RotateCcw className="size-4" aria-hidden />
                )}
                <span>Belum Masuk</span>
              </Button>
            )}
          </div>
        )}

        {cook && (
          <Button
            type="button"
            onClick={() => handleAction(cook.action)}
            disabled={busy}
            className="h-12 w-full text-base font-bold"
          >
            {loadingAction === cook.action ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <cook.icon className="size-4" aria-hidden />
            )}
            <span>{cook.label}</span>
            {cook.arrow && <ArrowRight className="size-4" aria-hidden />}
          </Button>
        )}
      </div>

      {/* Dialog konfirmasi pembatalan */}
      <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleConfirmCancel} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Batalkan Pesanan {dailyNum}?</DialogTitle>
              <DialogDescription>
                Pesanan atas nama <strong>{order.customer_name}</strong> akan dibatalkan dan tidak dihitung dalam laporan keuangan.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2">
              <label htmlFor={`cancel-reason-${order.id}`} className="text-sm font-semibold text-ink-900">
                Alasan pembatalan <span className="font-normal text-ink-600">(opsional)</span>
              </label>

              <div className="flex flex-wrap gap-2">
                {PRESET_CANCEL_REASONS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={cancelReason === preset}
                    onClick={() => setCancelReason(preset)}
                    className={`min-h-11 rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:outline-none ${
                      cancelReason === preset
                        ? "border-green-700 bg-green-50 font-semibold text-green-900"
                        : "border-line bg-card text-ink-600 hover:bg-cream-100 hover:text-ink-900"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <input
                id={`cancel-reason-${order.id}`}
                type="text"
                maxLength={200}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Misal: Bahan baku ayam habis..."
                className="h-12 w-full rounded-md border border-line bg-card px-3 text-base text-ink-900 outline-none transition focus:border-green-700 focus:ring-3 focus:ring-green-100"
              />
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCancelDialogOpen(false)}
                disabled={loadingAction === "batal"}
                className="h-11"
              >
                Kembali
              </Button>
              <Button type="submit" variant="destructive" disabled={loadingAction === "batal"} className="h-11 font-bold">
                {loadingAction === "batal" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    <span>Membatalkan...</span>
                  </>
                ) : (
                  <span>Ya, Batalkan Pesanan</span>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
