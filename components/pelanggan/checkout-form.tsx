"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Banknote,
  Check,
  Pencil,
  QrCode,
  ShoppingBag,
  Store,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { resolveCart } from "@/lib/cart";
import { formatRupiah } from "@/lib/format";
import type { Category } from "@/lib/menu";
import {
  addActiveOrder,
  createIdempotencyKey,
  getDeviceId,
  isValidIndonesianPhone,
} from "@/lib/orders-client";
import { useCart, writeCart } from "@/lib/use-cart";

interface CheckoutFormProps {
  categories: Category[];
  isOpen: boolean;
}

export function CheckoutForm({ categories, isOpen }: CheckoutFormProps) {
  const router = useRouter();
  const cart = useCart();
  const { lines, total, hasUnavailable } = resolveCart(cart, categories);

  const [orderType, setOrderType] = React.useState<"dine_in" | "takeaway">("dine_in");
  const [paymentMethod, setPaymentMethod] = React.useState<"qris" | "cash">("qris");
  const [customerName, setCustomerName] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [nameError, setNameError] = React.useState<string | null>(null);
  const [phoneError, setPhoneError] = React.useState<string | null>(null);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-cream-100">
          <ShoppingBag className="size-8 text-brown-700" aria-hidden />
        </span>
        <h2 className="mt-1 text-lg font-bold text-green-900">Keranjang masih kosong</h2>
        <p className="text-ink-600">Pilih menu dulu sebelum memesan.</p>
        <Button asChild className="mt-3 px-6">
          <Link href="/">Lihat menu</Link>
        </Button>
      </div>
    );
  }

  const validate = (): boolean => {
    let valid = true;
    const trimmedName = customerName.trim();

    if (trimmedName.length < 2 || trimmedName.length > 30) {
      setNameError("Nama pemesan wajib diisi (2–30 karakter).");
      valid = false;
    } else {
      setNameError(null);
    }

    if (customerPhone.trim() && !isValidIndonesianPhone(customerPhone)) {
      setPhoneError("Nomor HP harus berformat Indonesia (contoh: 081234567890).");
      valid = false;
    } else {
      setPhoneError(null);
    }

    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!isOpen) {
      setSubmitError("Maaf, toko sedang tutup. Pesanan tidak dapat diproses saat ini.");
      return;
    }

    if (hasUnavailable) {
      setSubmitError("Beberapa menu di keranjang sedang habis. Silakan hapus menu tersebut di keranjang.");
      return;
    }

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const idempotencyKey = createIdempotencyKey();
      const deviceId = getDeviceId();

      const payload = {
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim() || null,
        order_type: orderType,
        payment_method: paymentMethod,
        idempotency_key: idempotencyKey,
        device_id: deviceId,
        items: lines.map((l) => ({
          menu_item_id: l.line.menuItemId,
          option_ids: l.line.optionIds,
          quantity: l.line.quantity,
          note: l.line.note,
        })),
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setSubmitError(data.error || "Gagal membuat pesanan. Silakan coba lagi.");
        setIsSubmitting(false);
        return;
      }

      // Berhasil: kosongkan keranjang, catat ke pesanan aktif, lalu buka halaman lacak/bayar
      writeCart(() => []);
      addActiveOrder(data.public_token);
      router.push(`/pesanan/${data.public_token}`);
    } catch {
      setSubmitError("Gagal menghubungi server. Periksa koneksi internet kamu dan coba lagi.");
      setIsSubmitting(false);
    }
  };

  const section = "surface flex flex-col gap-4 rounded-2xl p-4 sm:p-5";
  const sectionTitle = "font-display text-lg font-extrabold text-green-900";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start lg:gap-6"
    >
      {/* Kolom kiri (desktop): isian. Di HP semua bagian satu kolom. */}
      <div className="flex flex-col gap-4">
        {!isOpen && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-2xl border border-warning/30 bg-warning-bg p-4 text-sm font-medium text-ink-900"
          >
            <Store className="size-5 shrink-0 text-warning" aria-hidden />
            <span>Toko sedang tutup. Pemesanan tidak dapat dikirim saat ini.</span>
          </div>
        )}

        {hasUnavailable && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-2xl border border-danger/30 bg-danger-bg p-4 text-sm text-ink-900"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="size-5 shrink-0 text-danger" aria-hidden />
              <span>Ada menu yang sedang habis di keranjang kamu.</span>
            </div>
            <Link href="/keranjang" className="inline-flex min-h-11 items-center font-semibold text-danger underline hover:text-danger/80">
              Perbaiki
            </Link>
          </div>
        )}

        {/* 1. Jenis pesanan */}
        <fieldset className={section}>
          <legend className={`${sectionTitle} float-left w-full`}>Mau makan di mana?</legend>
          <div className="grid grid-cols-2 gap-3">
            <ChoiceCard
              name="order_type"
              checked={orderType === "dine_in"}
              onChange={() => setOrderType("dine_in")}
              icon={UtensilsCrossed}
              title="Makan di sini"
              layout="stack"
            />
            <ChoiceCard
              name="order_type"
              checked={orderType === "takeaway"}
              onChange={() => setOrderType("takeaway")}
              icon={ShoppingBag}
              title="Bungkus"
              layout="stack"
            />
          </div>
        </fieldset>

        {/* 2. Data pemesan */}
        <div className={section}>
          <h2 className={sectionTitle}>Data pemesan</h2>
          <div>
            <label htmlFor="customer-name" className="block font-semibold text-ink-900">
              Nama pemesan <span className="text-danger" aria-hidden>*</span>
            </label>
            <p id="name-hint" className="mb-2 text-sm text-ink-600">Dipanggil saat pesanan siap.</p>
            <Input
              id="customer-name"
              name="customer_name"
              type="text"
              required
              maxLength={30}
              autoComplete="given-name"
              placeholder="Contoh: Budi"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                if (nameError) setNameError(null);
              }}
              aria-invalid={!!nameError}
              aria-describedby={nameError ? "name-hint name-error" : "name-hint"}
            />
            {nameError && (
              <p id="name-error" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-danger">
                <AlertCircle className="size-4 shrink-0" aria-hidden />
                <span>{nameError}</span>
              </p>
            )}
          </div>

          <div>
            <label htmlFor="customer-phone" className="block font-semibold text-ink-900">
              No. WhatsApp / HP <span className="font-normal text-ink-600">(opsional)</span>
            </label>
            <p id="phone-hint" className="mb-2 text-sm text-ink-600">Untuk konfirmasi bila ada menu yang habis.</p>
            <Input
              id="customer-phone"
              name="customer_phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="08xxxxxxxxxx"
              value={customerPhone}
              onChange={(e) => {
                setCustomerPhone(e.target.value);
                if (phoneError) setPhoneError(null);
              }}
              aria-invalid={!!phoneError}
              aria-describedby={phoneError ? "phone-hint phone-error" : "phone-hint"}
            />
            {phoneError && (
              <p id="phone-error" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-danger">
                <AlertCircle className="size-4 shrink-0" aria-hidden />
                <span>{phoneError}</span>
              </p>
            )}
          </div>
        </div>

        {/* 3. Metode pembayaran */}
        <fieldset className={section}>
          <legend className={`${sectionTitle} float-left w-full`}>Cara bayar</legend>
          <div className="flex flex-col gap-3">
            <ChoiceCard
              name="payment_method"
              checked={paymentMethod === "qris"}
              onChange={() => setPaymentMethod("qris")}
              icon={QrCode}
              title="QRIS (DANA Bisnis)"
              description="Semua bank & e-wallet: GoPay, OVO, ShopeePay, DANA"
            />
            <ChoiceCard
              name="payment_method"
              checked={paymentMethod === "cash"}
              onChange={() => setPaymentMethod("cash")}
              icon={Banknote}
              title="Cash / Tunai"
              description="Bayar langsung di kasir saat mengambil pesanan"
            />
          </div>
        </fieldset>
      </div>

      {/* Kolom kanan (desktop): ringkasan + total, ikut menempel saat digulir. Di HP `contents`
          supaya panel total tetap menempel di bawah layar sepanjang formulir. */}
      <div className="contents lg:sticky lg:top-6 lg:flex lg:flex-col lg:gap-4">
        {/* 4. Ringkasan pesanan */}
        <div className={section}>
          <div className="flex items-center justify-between">
            <h2 className={sectionTitle}>Ringkasan pesanan</h2>
            <Link
              href="/keranjang"
              className="-mr-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-green-700 hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:outline-none"
            >
              <Pencil className="size-3.5" aria-hidden />
              Ubah
            </Link>
          </div>

          <ul className="-mt-1 divide-y divide-line">
            {lines.map(({ key, line, item, options, subtotal, available }) => {
              const name = item?.name ?? "Menu tidak tersedia";
              return (
                <li key={key} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className={`font-medium ${available ? "text-ink-900" : "text-danger line-through"}`}>
                      {line.quantity}x {name}
                    </p>
                    {options.length > 0 && (
                      <p className="text-ink-600">{options.map((o) => o.name).join(", ")}</p>
                    )}
                    {line.note && <p className="text-ink-600 italic">“{line.note}”</p>}
                  </div>
                  <span className="shrink-0 font-semibold text-ink-900 tabular-nums">
                    {available ? formatRupiah(subtotal) : "Habis"}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-danger/30 bg-danger-bg p-4 text-sm font-medium text-danger"
          >
            <AlertCircle className="size-5 shrink-0" aria-hidden />
            <span>{submitError}</span>
          </div>
        )}

        {/* 5. Total + kirim: menempel di bawah layar (zona jempol). */}
        <div className="sticky bottom-0 -mx-4 border-t border-line bg-cream-50/95 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:mx-0 sm:rounded-t-2xl sm:border-x lg:static lg:rounded-2xl lg:border lg:bg-card lg:p-5 lg:shadow-card lg:backdrop-blur-none">
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-ink-600">Total pembayaran</span>
            <span data-testid="checkout-total" className="font-display text-2xl font-extrabold text-green-900 tabular-nums">
              {formatRupiah(total)}
            </span>
          </div>
          <Button
            type="submit"
            disabled={isSubmitting || !isOpen || hasUnavailable}
            className="w-full text-base font-bold"
            size="lg"
          >
            {isSubmitting
              ? "Memproses pesanan..."
              : !isOpen
                ? "Toko sedang tutup"
                : hasUnavailable
                  ? "Menu habis di keranjang"
                  : `Pesan Sekarang · ${formatRupiah(total)}`}
          </Button>
        </div>
      </div>
    </form>
  );
}

/**
 * Kartu pilihan besar (design-system §6.7) di atas radio asli: keyboard (panah) & pembaca layar bekerja
 * seperti radio biasa. Input transparan menutupi kartu agar ketukan di mana pun memilihnya.
 */
function ChoiceCard({
  name,
  checked,
  onChange,
  icon: Icon,
  title,
  description,
  layout = "row",
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  icon: LucideIcon;
  title: string;
  description?: string;
  layout?: "row" | "stack";
}) {
  return (
    <label
      className={`relative flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-[border-color,background-color,box-shadow] has-focus-visible:ring-2 has-focus-visible:ring-green-700 has-focus-visible:ring-offset-2 ${
        layout === "stack" ? "flex-col justify-center text-center" : ""
      } ${checked ? "border-green-700 bg-green-50 shadow-[inset_0_0_0_1px_var(--color-green-700)]" : "border-line bg-card hover:bg-cream-100"}`}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="absolute inset-0 z-10 size-full cursor-pointer appearance-none rounded-xl opacity-0"
      />
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors ${
          checked ? "bg-green-700 text-cream-50" : "bg-cream-100 text-green-700"
        }`}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <span className={`min-w-0 ${layout === "row" ? "flex-1" : ""}`}>
        <span className="block font-bold text-ink-900">{title}</span>
        {description && <span className="block text-sm text-ink-600">{description}</span>}
      </span>
      {layout === "row" && (
        <span
          aria-hidden
          className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
            checked ? "border-green-700 bg-green-700 text-cream-50" : "border-line"
          }`}
        >
          {checked && <Check className="size-3.5" strokeWidth={3} />}
        </span>
      )}
    </label>
  );
}
