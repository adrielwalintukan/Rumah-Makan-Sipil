"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  BellRing,
  Check,
  Clock,
  Flame,
  PartyPopper,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "cn";
import { PaymentCard } from "@/components/pelanggan/payment-card";
import { formatRupiah } from "@/lib/format";
import { addActiveOrder, removeActiveOrder } from "@/lib/orders-client";

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  subtotal: number;
  options?: Array<{ name: string }>;
  note?: string;
}

export interface OrderData {
  public_token: string;
  order_date: string;
  daily_number: number;
  customer_name: string;
  order_type: "dine_in" | "takeaway";
  payment_method: "qris" | "cash";
  payment_status: "belum_bayar" | "menunggu_verifikasi" | "lunas";
  status: "baru" | "dimasak" | "siap" | "selesai" | "batal";
  cancel_reason?: string | null;
  total: number;
  created_at: string;
  paid_at?: string | null;
  items?: OrderItem[];
}

export interface OrderTrackerProps {
  initialOrder: OrderData;
  qrisImageUrl: string | null;
}

// Deskripsi sengaja tidak mengulang kata label ("Menunggu Dimasak", "Sedang Dimasak", "Selesai")
// supaya pembaca layar tidak mendengar kalimat yang sama dua kali.
const STATUS_COPY = {
  baru: {
    label: "Menunggu Dimasak",
    description: "Pesananmu sudah kami terima dan masuk antrean dapur.",
    icon: Clock,
    tone: "bg-info-bg text-info",
  },
  dimasak: {
    label: "Sedang Dimasak",
    description: "Koki sedang menyiapkan pesananmu di dapur.",
    icon: Flame,
    tone: "bg-warning-bg text-warning",
  },
  selesai: {
    label: "Selesai",
    description: "Terima kasih sudah memesan. Selamat menikmati!",
    icon: PartyPopper,
    tone: "bg-green-100 text-green-800",
  },
} as const;

const STEPS = [
  { key: "baru", label: "Diterima" },
  { key: "dimasak", label: "Dimasak" },
  { key: "siap", label: "Siap" },
  { key: "selesai", label: "Selesai" },
] as const;

export function OrderTracker({ initialOrder, qrisImageUrl }: OrderTrackerProps) {
  const [order, setOrder] = React.useState<OrderData>(initialOrder);
  const prevStatusRef = React.useRef(initialOrder.status);

  // Pastikan pesanan tersimpan di active_orders HP pelanggan (US-06)
  React.useEffect(() => {
    if (order.status !== "selesai" && order.status !== "batal") {
      addActiveOrder(order.public_token);
    } else {
      removeActiveOrder(order.public_token);
    }
  }, [order.public_token, order.status]);

  // Polling pembaruan status setiap 5 detik selama tab aktif
  // shortcut: polling, bukan realtime, karena pelanggan tidak punya sesi untuk RLS; ganti ke Realtime Broadcast jika beban polling terasa (docs/architecture.md §7).
  React.useEffect(() => {
    if (order.status === "selesai" || order.status === "batal") {
      return;
    }

    let isMounted = true;

    const fetchLatestOrder = async () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }

      try {
        const res = await fetch(`/api/orders/${order.public_token}`, {
          headers: { "Cache-Control": "no-cache" },
        });

        if (!res.ok) return;

        const data: OrderData = await res.json();
        if (!isMounted) return;

        // Picu getar bila status beralih menjadi siap (US-06)
        if (prevStatusRef.current !== "siap" && data.status === "siap") {
          if (typeof window !== "undefined" && "vibrate" in navigator) {
            try {
              navigator.vibrate([200, 100, 200]);
            } catch {
              // diabaikan bila ditolak oleh browser
            }
          }
        }

        prevStatusRef.current = data.status;
        setOrder(data);
      } catch {
        // Abaikan gangguan jaringan temporer
      }
    };

    const intervalId = setInterval(fetchLatestOrder, 5000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchLatestOrder();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [order.public_token, order.status]);

  const dailyNum = String(order.daily_number).padStart(3, "0");
  const isFinal = order.status === "selesai" || order.status === "batal";
  const TypeIcon = order.order_type === "dine_in" ? UtensilsCrossed : ShoppingBag;

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
      {/* Tombol kembali & judul */}
      <div className="flex items-center gap-3 lg:col-span-2">
        <Link
          href="/"
          aria-label="Kembali ke menu"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink-900 transition hover:bg-cream-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold text-green-900 sm:text-3xl">Pesanan #{dailyNum}</h1>
          {!isFinal && (
            <p className="flex items-center gap-1.5 text-xs text-ink-600">
              <span className="relative flex size-2" aria-hidden>
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-success" />
              </span>
              Status diperbarui otomatis
            </p>
          )}
        </div>
      </div>

      {/* Kartu status: nomor antrean + status masak + progres */}
      <section
        aria-label="Status pesanan"
        className="surface overflow-hidden rounded-2xl lg:col-start-1 lg:row-start-2"
      >
        {/* Region status dinamis dengan aria-live="polite" (US-06, design-system §9) */}
        <div role="status" aria-live="polite" aria-atomic="true" className="flex flex-col gap-5 p-5 sm:p-6">
          {order.status === "baru" && (
            <p className="-mb-2 flex items-center gap-1.5 text-sm font-semibold text-success">
              <Check className="size-4" aria-hidden />
              Pesanan berhasil dibuat
            </p>
          )}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink-600">Nomor antrean</p>
              <p className="mt-1 font-display text-6xl leading-none font-bold text-green-900 tabular-nums sm:text-7xl">
                #{dailyNum}
              </p>
              <p className="mt-3 text-sm text-ink-600">
                Atas nama <span className="font-semibold text-ink-900">{order.customer_name}</span>
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-cream-50 px-3 py-1.5 text-xs font-semibold text-ink-900">
              <TypeIcon className="size-3.5 text-green-700" aria-hidden />
              {order.order_type === "dine_in" ? "Makan di sini" : "Bungkus"}
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={order.status}
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
            >
              <StatusBlock order={order} dailyNum={dailyNum} />
            </motion.div>
          </AnimatePresence>
        </div>

        {order.status !== "batal" && <ProgressSteps status={order.status} />}
      </section>

      {/* Kartu pembayaran: QRIS atau cash */}
      <div className="lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-2">
        <PaymentCard
          order={order}
          qrisImageUrl={qrisImageUrl}
          onPaymentStatusChange={(newStatus) => {
            setOrder((prev) => ({ ...prev, payment_status: newStatus }));
          }}
        />
      </div>

      {/* Rincian item pesanan */}
      <section aria-labelledby="rincian-pesanan" className="surface rounded-2xl p-5 lg:col-start-1 lg:row-start-3">
        <h2 id="rincian-pesanan" className="text-base font-bold text-ink-900">
          Rincian pesanan
        </h2>
        <ul className="mt-2 divide-y divide-line">
          {Array.isArray(order.items) &&
            order.items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                <div className="flex min-w-0 gap-3">
                  <span className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md bg-green-50 px-1.5 text-xs font-bold text-green-800 tabular-nums">
                    {item.quantity}x
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-ink-900">{item.name}</p>
                    {Array.isArray(item.options) && item.options.length > 0 && (
                      <p className="text-xs text-ink-600">{item.options.map((o) => o.name).join(", ")}</p>
                    )}
                    {item.note && <p className="text-xs text-ink-600 italic">“{item.note}”</p>}
                  </div>
                </div>
                <span className="shrink-0 font-semibold text-ink-900 tabular-nums">
                  {formatRupiah(item.subtotal)}
                </span>
              </li>
            ))}
        </ul>

        <div className="mt-1 flex items-baseline justify-between border-t border-line pt-3">
          <span className="text-sm font-semibold text-ink-600">Total</span>
          <span className="font-display text-xl font-bold text-green-900 tabular-nums">
            {formatRupiah(order.total)}
          </span>
        </div>
      </section>
    </div>
  );
}

function StatusBlock({ order, dailyNum }: { order: OrderData; dailyNum: string }) {
  if (order.status === "siap") {
    return (
      <div
        data-testid="order-ready-banner"
        className="flex items-start gap-3 rounded-xl bg-green-700 p-4 text-white shadow-card"
      >
        <motion.span
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15"
          initial={{ rotate: -18 }}
          animate={{ rotate: [-18, 14, -10, 6, 0] }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <BellRing className="size-5" aria-hidden />
        </motion.span>
        <div>
          <p className="text-base font-bold">Pesanan kamu siap! Silakan ambil di kasir.</p>
          <p className="mt-1 text-sm text-white/85">
            Sebutkan nomor antrean <strong className="font-bold text-white">#{dailyNum}</strong> saat mengambil
            makanan.
          </p>
        </div>
      </div>
    );
  }

  if (order.status === "batal") {
    return (
      <div
        data-testid="order-cancelled-banner"
        className="flex items-start gap-3 rounded-xl border border-danger/30 bg-danger-bg p-4"
      >
        <AlertCircle className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden />
        <div>
          <p className="text-base font-bold text-danger">Pesanan dibatalkan</p>
          {order.cancel_reason ? (
            <p className="mt-1 text-sm text-ink-600">
              Alasan pembatalan: <strong className="font-semibold text-ink-900">{order.cancel_reason}</strong>
            </p>
          ) : (
            <p className="mt-1 text-sm text-ink-600">Silakan hubungi kasir jika ada kendala.</p>
          )}
        </div>
      </div>
    );
  }

  const copy = STATUS_COPY[order.status];
  const Icon = copy.icon;

  return (
    <div className="flex items-start gap-3 rounded-xl border border-line bg-cream-50 p-4">
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", copy.tone)}>
        <Icon className="size-5" aria-hidden />
      </span>
      <div>
        <p className="text-base font-bold text-ink-900">{copy.label}</p>
        <p className="mt-0.5 text-sm text-ink-600">{copy.description}</p>
      </div>
    </div>
  );
}

/** Progres visual 4 langkah. Disembunyikan dari pembaca layar karena isinya sudah diumumkan region status. */
function ProgressSteps({ status }: { status: Exclude<OrderData["status"], "batal"> }) {
  const current = STEPS.findIndex((s) => s.key === status);

  return (
    <div aria-hidden className="border-t border-line bg-cream-50/70 px-5 py-4 sm:px-6">
      <div className="relative grid grid-cols-4">
        {/* Rel dan isian progres: dari tengah langkah pertama ke tengah langkah terakhir */}
        <div className="absolute top-3.5 right-[12.5%] left-[12.5%] h-0.5 -translate-y-1/2 rounded-full bg-cream-200">
          <motion.div
            className="h-full origin-left rounded-full bg-green-700"
            initial={false}
            animate={{ scaleX: current / (STEPS.length - 1) }}
            transition={{ type: "spring", stiffness: 160, damping: 26 }}
          />
        </div>

        {STEPS.map((step, i) => {
          const done = i < current || status === "selesai";
          const active = i === current && status !== "selesai";
          return (
            <div key={step.key} className="relative flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "relative flex size-7 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors duration-300",
                  done && "border-green-700 bg-green-700 text-white",
                  active && "border-green-700 bg-card text-green-800",
                  !done && !active && "border-cream-200 bg-card text-ink-600"
                )}
              >
                {active && (
                  <span className="absolute inset-0 animate-ping rounded-full border-2 border-green-700/40 motion-reduce:animate-none" />
                )}
                {done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
              </span>
              <span
                className={cn(
                  "text-xs",
                  done || active ? "font-semibold text-ink-900" : "font-medium text-ink-600"
                )}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
