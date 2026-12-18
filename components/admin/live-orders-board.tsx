"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bell, BellOff, Monitor, RefreshCw, Utensils, Wifi, WifiOff } from "lucide-react";
import type { AdminOrder, OrderStatus } from "@/lib/admin-orders";
import { getOrderItems } from "@/lib/admin-orders";
import { useWakeLock } from "@/lib/hooks/use-wake-lock";
import { useMediaQuery } from "@/lib/hooks/use-media-query";
import { readSoundChoice, readSoundPreference, soundNotifier, writeSoundPreference } from "@/lib/sound";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { OrderCard } from "./order-card";
import { StoreStatusToggle } from "./store-status-toggle";

type OrdersSetter = React.Dispatch<React.SetStateAction<AdminOrder[]>>;

/** Pesanan batal atau selesai+lunas tidak lagi tampil di board (sama dengan filter getLiveOrders). */
export function isClosedOrder(order: Pick<AdminOrder, "status" | "payment_status">): boolean {
  return order.status === "batal" || (order.status === "selesai" && order.payment_status === "lunas");
}

/** Payload realtime bisa kosong (mis. `{}` + error 401 bila soket belum membawa sesi); jangan dirender. */
export function isOrderPayload(value: unknown): value is AdminOrder {
  const o = value as Partial<AdminOrder> | null;
  return !!o && typeof o.id === "string" && Number.isInteger(o.total);
}

/**
 * Terapkan perubahan pesanan ke daftar live: keluarkan pesanan yang sudah tutup, selain itu
 * gabungkan field terbaru dengan mempertahankan order_items yang sudah dimuat. UPDATE untuk
 * pesanan yang belum ada di board (tiba sebelum INSERT-nya) ditambahkan dulu; item-nya diisi
 * oleh handler INSERT yang menyusul.
 */
export function applyOrderUpdate(prev: AdminOrder[], updated: AdminOrder): AdminOrder[] {
  if (isClosedOrder(updated)) {
    return prev.filter((o) => o.id !== updated.id);
  }
  if (!prev.some((o) => o.id === updated.id)) {
    return [...prev, { ...updated, order_items: [] }];
  }
  return prev.map((o) =>
    o.id === updated.id ? { ...o, ...updated, order_items: o.order_items } : o
  );
}

/**
 * Masukkan pesanan baru ke state SEBELUM memuat item-nya, supaya event UPDATE yang tiba
 * selama item dimuat (mis. klaim bayar pelanggan) menemukan pesanan dan tidak hilang.
 * Pesanan yang sudah diketahui tutup (UPDATE batal/lunas tiba lebih dulu) tidak ditambahkan.
 */
export async function insertOrderThenLoadItems(
  rawOrder: AdminOrder,
  setOrders: OrdersSetter,
  loadItems: (orderId: string) => Promise<AdminOrder["order_items"]>,
  closedIds: ReadonlySet<string> = new Set()
) {
  if (closedIds.has(rawOrder.id)) return;
  setOrders((prev) =>
    prev.some((o) => o.id === rawOrder.id) ? prev : [...prev, { ...rawOrder, order_items: [] }]
  );
  const items = await loadItems(rawOrder.id);
  setOrders((prev) => prev.map((o) => (o.id === rawOrder.id ? { ...o, order_items: items } : o)));
}

interface LiveOrdersBoardProps {
  initialOrders: AdminOrder[];
  initialIsOpen?: boolean;
}

export function LiveOrdersBoard({ initialOrders, initialIsOpen = false }: LiveOrdersBoardProps) {
  const [orders, setOrders] = React.useState<AdminOrder[]>(initialOrders);
  const [connectionStatus, setConnectionStatus] = React.useState<"connecting" | "connected" | "disconnected">("connecting");
  const [isSoundEnabled, setIsSoundEnabled] = React.useState(false);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [newOrderIds, setNewOrderIds] = React.useState<Set<string>>(new Set());
  const [mobileTab, setMobileTab] = React.useState<"semua" | OrderStatus>("semua");
  // Kanban 3 kolom mulai 768 px (kolom ±220 px); di bawahnya satu kolom dengan filter status.
  const isKanban = useMediaQuery("(min-width: 768px)", false);
  // Id pesanan yang sudah tutup lewat realtime, agar INSERT yang tiba belakangan tidak menghidupkannya lagi.
  const closedIds = React.useRef(new Set<string>());

  // Screen Wake Lock API (Issue #12 & PRD US-10)
  const { isSupported: isWakeLockSupported, isActive: isWakeLockActive, request: requestWakeLock } = useWakeLock();

  // Aktifkan Wake Lock otomatis saat pertama kali dibuka
  React.useEffect(() => {
    if (isWakeLockSupported) {
      requestWakeLock();
    }
  }, [isWakeLockSupported, requestWakeLock]);

  // Status suara juga di ref agar handler realtime tidak perlu dipasang ulang saat suara diubah.
  const soundEnabledRef = React.useRef(false);
  // null = belum dibaca (hindari banner berkedip sebelum mount); true = pemilik sengaja mematikan.
  const [soundMutedByChoice, setSoundMutedByChoice] = React.useState<boolean | null>(null);

  const setSound = React.useCallback((on: boolean) => {
    soundEnabledRef.current = on;
    setIsSoundEnabled(on);
    setSoundMutedByChoice(!on);
    writeSoundPreference(on);
  }, []);

  // Fungsi toggle audio dengan penanganan browser autoplay
  const handleToggleSound = async () => {
    if (!isSoundEnabled) {
      const ok = await soundNotifier.unlock();
      if (ok) {
        soundNotifier.playOrderNotification();
        setSound(true);
      }
    } else {
      setSound(false);
    }
  };

  React.useEffect(() => {
    // localStorage hanya ada di klien; membacanya saat render akan membuat hidrasi tidak cocok.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSoundMutedByChoice(readSoundChoice() === false);
  }, []);

  // Setelah muat ulang (atau layar dikunci lalu dibuka), browser mewajibkan gestur untuk audio:
  // ketukan pertama menyalakan suara kembali. Pakai "click" (bukan pointerdown) agar klik sampai ke
  // targetnya dulu; banner yang hilang tidak menggeser kartu di bawah jari sebelum klik terkirim.
  React.useEffect(() => {
    if (isSoundEnabled || !readSoundPreference()) return;
    const onFirstTap = async (e: MouseEvent) => {
      // Tombol suara (dan tombol di banner) punya handler klik sendiri; jika ikut menyalakan di sini, kliknya malah mematikan.
      if ((e.target as Element | null)?.closest("[data-sound-toggle]")) return;
      if (await soundNotifier.unlock()) setSound(true);
    };
    document.addEventListener("click", onFirstTap);
    return () => document.removeEventListener("click", onFirstTap);
  }, [isSoundEnabled, setSound]);

  // iOS bisa menangguhkan audio saat layar dikunci. Kembali ke banner tanpa mengubah pilihan tersimpan.
  React.useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      if (!soundEnabledRef.current || soundNotifier.isUnlocked()) return;
      soundEnabledRef.current = false;
      setIsSoundEnabled(false);
      setSoundMutedByChoice(false);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  // Muat ulang data pesanan dari server (re-sync)
  const refreshOrders = React.useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json.orders) {
          setOrders(json.orders);
        }
      }
    } catch {
      // Abaikan error jaringan sementara
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // Satu jalur untuk UPDATE realtime dan respons sukses dari kartu pesanan (OrderCard hanya memanggil
  // onOrderUpdated setelah server mengonfirmasi), supaya id pesanan tutup selalu tercatat di closedIds.
  const handleOrderUpdated = React.useCallback((updated: AdminOrder) => {
    if (isClosedOrder(updated)) closedIds.current.add(updated.id);
    setOrders((prev) => applyOrderUpdate(prev, updated));
  }, []);

  // Subscribe Supabase Realtime postgres_changes
  React.useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;

    const subscribe = async () => {
      // Soket realtime wajib membawa token sesi pemilik sebelum join; tanpanya RLS mengirim payload kosong (401).
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      if (data.session) await supabase.realtime.setAuth(data.session.access_token);
      if (cancelled) return;

      channel = supabase
        .channel("admin-orders-live")
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "orders",
          },
          async (payload) => {
            if (!isOrderPayload(payload.new)) {
              refreshOrders();
              return;
            }
            const rawOrder = payload.new;

            // Mainkan bunyi notifikasi pesanan baru jika audio aktif
            if (soundEnabledRef.current) {
              soundNotifier.playOrderNotification();
            }

            // Tandai kartu pesanan baru (cincin biru + label "Baru masuk") selama 5 detik
            setNewOrderIds((prev) => new Set(prev).add(rawOrder.id));
            setTimeout(() => {
              setNewOrderIds((prev) => {
                const next = new Set(prev);
                next.delete(rawOrder.id);
                return next;
              });
            }, 5000);

            await insertOrderThenLoadItems(rawOrder, setOrders, (id) => getOrderItems(supabase, id), closedIds.current);
          }
        )
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "orders",
          },
          (payload) => {
            if (isOrderPayload(payload.new)) handleOrderUpdated(payload.new);
            else refreshOrders();
          }
        )
        .subscribe((status) => {
          if (status === "SUBSCRIBED") {
            setConnectionStatus("connected");
            refreshOrders();
          } else if (status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            setConnectionStatus("disconnected");
          }
        });
    };
    subscribe();

    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [refreshOrders, handleOrderUpdated]);

  // Kelompokkan pesanan berdasarkan status kanban
  const ordersBaru = orders.filter((o) => o.status === "baru");
  const ordersDimasak = orders.filter((o) => o.status === "dimasak");
  const ordersSiap = orders.filter((o) => o.status === "siap" || o.status === "selesai");

  const columns: { key: Exclude<OrderStatus, "selesai" | "batal">; title: string; short: string; dot: string; orders: AdminOrder[]; empty: string }[] = [
    { key: "baru", title: "Pesanan Baru", short: "Baru", dot: "bg-info", orders: ordersBaru, empty: "Tidak ada pesanan baru" },
    { key: "dimasak", title: "Sedang Dimasak", short: "Dimasak", dot: "bg-warning", orders: ordersDimasak, empty: "Dapur sedang santai" },
    { key: "siap", title: "Siap Diambil", short: "Siap", dot: "bg-success", orders: ordersSiap, empty: "Belum ada pesanan siap" },
  ];

  const mobileFilteredOrders =
    mobileTab === "semua" ? orders : (columns.find((c) => c.key === mobileTab)?.orders ?? []);

  const renderCards = (list: AdminOrder[]) => (
    <AnimatePresence initial={false} mode="popLayout">
      {list.map((order) => (
        <motion.div
          key={order.id}
          layout="position"
          initial={{ opacity: 0, y: -16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
        >
          <OrderCard order={order} isNew={newOrderIds.has(order.id)} onOrderUpdated={handleOrderUpdated} />
        </motion.div>
      ))}
    </AnimatePresence>
  );

  const connection =
    connectionStatus === "connected"
      ? { tone: "bg-success-bg text-success", icon: <Wifi className="size-3.5" aria-hidden />, label: "Terhubung" }
      : connectionStatus === "connecting"
        ? {
            tone: "bg-warning-bg text-warning",
            icon: <RefreshCw className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden />,
            label: "Menghubungkan...",
          }
        : { tone: "bg-danger-bg text-danger", icon: <WifiOff className="size-3.5" aria-hidden />, label: "Terputus" };

  return (
    <div className="flex flex-col gap-5">
      {connectionStatus === "disconnected" && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger/30 bg-danger-bg p-3.5 text-sm text-danger"
        >
          <div className="flex items-center gap-2.5">
            <WifiOff className="size-5 shrink-0" aria-hidden />
            <span className="font-semibold">Koneksi realtime terputus. Mencoba menyambungkan kembali...</span>
          </div>
          <Button
            variant="outline"
            onClick={refreshOrders}
            disabled={isRefreshing}
            className="h-11 border-danger/40 bg-card text-sm text-danger hover:bg-danger-bg hover:text-danger"
          >
            <RefreshCw className={`size-4 ${isRefreshing ? "animate-spin motion-reduce:animate-none" : ""}`} aria-hidden />
            Coba Lagi
          </Button>
        </div>
      )}

      {!isSoundEnabled && soundMutedByChoice === false && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/30 bg-warning-bg p-3.5 text-sm text-warning"
        >
          <div className="flex items-center gap-2.5">
            <BellOff className="size-5 shrink-0" aria-hidden />
            <span className="font-semibold">Suara pesanan mati. Pesanan baru tidak akan berbunyi.</span>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={handleToggleSound}
            data-sound-toggle
            className="h-11 border-warning/40 bg-card text-sm text-warning hover:bg-warning-bg hover:text-warning"
          >
            Nyalakan suara
          </Button>
        </div>
      )}

      {/* Kepala halaman: judul + status, lalu kontrol toko (toggle melebar di HP, ikon 44 px) */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-green-900 sm:text-3xl">Pesanan Live</h1>
            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-green-700 px-2 text-sm font-bold text-white tabular-nums">
              {orders.length}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-semibold">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${connection.tone}`}>
              {connection.icon}
              <span>{connection.label}</span>
            </span>
            {isWakeLockSupported && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${
                  isWakeLockActive ? "bg-brown-100 text-brown-700" : "bg-muted-status-bg text-muted-status"
                }`}
                title={isWakeLockActive ? "Layar dijaga tetap menyala" : "Layar dapat meredup"}
              >
                <Monitor className="size-3.5" aria-hidden />
                <span>{isWakeLockActive ? "Layar Aktif" : "Layar Normal"}</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1 md:flex-none">
            <StoreStatusToggle initialIsOpen={initialIsOpen} />
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={handleToggleSound}
            aria-pressed={isSoundEnabled}
            data-sound-toggle
            title={isSoundEnabled ? "Suara Aktif" : "Aktifkan Suara"}
            className={`h-11 min-w-11 shrink-0 px-3 text-sm ${
              isSoundEnabled
                ? "border-success/30 bg-success-bg text-success hover:bg-success-bg hover:text-success"
                : "border-line bg-card text-ink-600 hover:bg-cream-100 hover:text-ink-900"
            }`}
          >
            {isSoundEnabled ? <Bell className="size-4" aria-hidden /> : <BellOff className="size-4" aria-hidden />}
            <span className="sr-only sm:not-sr-only">{isSoundEnabled ? "Suara Aktif" : "Aktifkan Suara"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={refreshOrders}
            disabled={isRefreshing}
            aria-label="Segarkan daftar pesanan"
            title="Segarkan daftar pesanan"
            className="size-11 shrink-0 border-line bg-card px-0 text-ink-600 hover:bg-cream-100 hover:text-ink-900"
          >
            <RefreshCw className={`size-4 ${isRefreshing ? "animate-spin motion-reduce:animate-none" : ""}`} aria-hidden />
          </Button>
        </div>
      </div>

      {isKanban ? (
        /* Tablet & desktop (≥ 768 px): kanban 3 kolom */
        <div className="grid grid-cols-3 items-start gap-3 lg:gap-4">
          {columns.map((col) => (
            <section
              key={col.key}
              aria-labelledby={`kolom-${col.key}`}
              className="flex min-w-0 flex-col gap-2.5 rounded-2xl bg-cream-100 p-2 lg:p-2.5"
            >
              <div className="flex items-center justify-between px-1.5 pt-1">
                <div className="flex min-w-0 items-center gap-2">
                  <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${col.dot}`} />
                  <h2 id={`kolom-${col.key}`} className="truncate text-sm font-bold text-ink-900">
                    {col.title}
                  </h2>
                </div>
                <span className="rounded-full bg-card px-2 py-0.5 text-xs font-bold text-ink-600 tabular-nums">
                  {col.orders.length}
                </span>
              </div>
              <div className="flex min-h-40 flex-col gap-2.5">
                {renderCards(col.orders)}
                {col.orders.length === 0 && (
                  <p className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-line px-3 py-8 text-center text-xs font-medium text-ink-600">
                    {col.empty}
                  </p>
                )}
              </div>
            </section>
          ))}
        </div>
      ) : (
        /* HP (< 768 px): filter status tersegmentasi + satu kolom */
        <div className="flex flex-col gap-4">
          <div role="group" aria-label="Saring status pesanan" className="grid grid-cols-4 gap-1 rounded-xl bg-cream-100 p-1">
            {([{ key: "semua", short: "Semua", orders }, ...columns] as const).map((tab) => {
              const active = mobileTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setMobileTab(tab.key)}
                  aria-pressed={active}
                  aria-label={`${tab.short} (${tab.orders.length})`}
                  className={`relative flex min-h-11 items-center justify-center gap-1 rounded-lg px-1 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:outline-none ${
                    active ? "font-bold text-green-900" : "font-semibold text-ink-600 hover:text-ink-900"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-status-filter"
                      aria-hidden
                      className="absolute inset-0 rounded-lg bg-card shadow-card"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                  <span className="relative">{tab.short}</span>
                  <span className="relative text-xs font-semibold text-ink-600 tabular-nums">{tab.orders.length}</span>
                </button>
              );
            })}
          </div>

          {mobileFilteredOrders.length > 0 ? (
            <div className="flex flex-col gap-3">{renderCards(mobileFilteredOrders)}</div>
          ) : (
            <div className="rounded-lg border border-dashed border-line bg-card px-6 py-10 text-center">
              <Utensils className="mx-auto mb-2 size-8 text-ink-600" aria-hidden />
              <p className="font-semibold text-ink-900">Belum ada pesanan aktif</p>
              <p className="mt-1 text-sm text-ink-600">Pesanan baru yang masuk akan otomatis tampil di sini.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
