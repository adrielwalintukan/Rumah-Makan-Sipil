"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Bell, CheckCircle2, Flame } from "lucide-react";
import { getActiveOrders, removeActiveOrder } from "@/lib/orders-client";

interface ActiveOrderSummary {
  public_token: string;
  daily_number: number;
  status: "baru" | "dimasak" | "siap" | "selesai" | "batal";
}

export function ActiveOrderBanner() {
  const [activeOrder, setActiveOrder] = React.useState<ActiveOrderSummary | null>(null);

  React.useEffect(() => {
    let isMounted = true;
    const tokens = getActiveOrders();
    if (tokens.length === 0) return;

    const token = tokens[0];

    async function checkActiveOrder() {
      try {
        const res = await fetch(`/api/orders/${token}`, {
          headers: { "Cache-Control": "no-cache" },
        });

        if (!res.ok) {
          // Token tidak valid atau 404, bersihkan dari active_orders
          removeActiveOrder(token);
          return;
        }

        const data = await res.json();
        if (!isMounted) return;

        // Jika pesanan sudah selesai atau dibatalkan, jangan tampilkan banner dan hapus dari active_orders
        if (data.status === "selesai" || data.status === "batal") {
          removeActiveOrder(token);
          setActiveOrder(null);
          return;
        }

        setActiveOrder({
          public_token: data.public_token,
          daily_number: data.daily_number,
          status: data.status,
        });
      } catch {
        // Abaikan bila ada gangguan jaringan sesaat
      }
    }

    checkActiveOrder();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!activeOrder) return null;

  const dailyNum = String(activeOrder.daily_number).padStart(3, "0");

  const statusConfig = {
    baru: {
      label: "Menunggu dimasak",
      icon: Bell,
      badgeClass: "bg-info-bg text-info border-info/20",
    },
    dimasak: {
      label: "Sedang dimasak",
      icon: Flame,
      badgeClass: "bg-warning-bg text-warning border-warning/20",
    },
    siap: {
      label: "Siap diambil!",
      icon: CheckCircle2,
      badgeClass: "bg-success text-white border-success",
    },
  }[activeOrder.status as "baru" | "dimasak" | "siap"] || {
    label: "Diproses",
    icon: Bell,
    badgeClass: "bg-cream-100 text-ink-600 border-line",
  };

  const StatusIcon = statusConfig.icon;

  return (
    <section aria-label="Pesanan aktif" className="mt-4">
      <Link
        href={`/pesanan/${activeOrder.public_token}`}
        className="group flex items-center justify-between gap-3 rounded-2xl border border-green-200 bg-green-50 p-3.5 transition-[border-color,background-color,transform] hover:border-green-700 hover:bg-green-100 focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:outline-none active:scale-[0.99]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-700 text-white">
            <StatusIcon className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-green-900">
              Pesanan aktif kamu <span className="font-bold">#{dailyNum}</span>
            </p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${statusConfig.badgeClass}`}
              >
                {statusConfig.label}
              </span>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 text-sm font-bold text-green-800 transition-transform group-hover:translate-x-0.5">
          <span>Lihat status</span>
          <ArrowRight className="size-4" aria-hidden />
        </div>
      </Link>
    </section>
  );
}
