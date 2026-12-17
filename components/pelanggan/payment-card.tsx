/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import {
  AlertCircle,
  AlertTriangle,
  Banknote,
  CheckCircle2,
  Clock,
  Download,
  Maximize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatRupiah } from "@/lib/format";

export interface PaymentCardProps {
  order: {
    public_token: string;
    daily_number: number;
    customer_name: string;
    payment_method: "qris" | "cash";
    payment_status: "belum_bayar" | "menunggu_verifikasi" | "lunas";
    total: number;
  };
  qrisImageUrl: string | null;
  onPaymentStatusChange?: (newStatus: "belum_bayar" | "menunggu_verifikasi" | "lunas") => void;
}

const QRIS_DOWNLOAD_NAME = "qris-rumah-makan-sipil.png";

export function PaymentCard({ order, qrisImageUrl, onPaymentStatusChange }: PaymentCardProps) {
  const [localClaimedStatus, setLocalClaimedStatus] = React.useState<
    "belum_bayar" | "menunggu_verifikasi" | "lunas" | null
  >(null);
  const [isClaiming, setIsClaiming] = React.useState(false);
  const [claimError, setClaimError] = React.useState<string | null>(null);

  const paymentStatus =
    order.payment_status === "lunas"
      ? "lunas"
      : localClaimedStatus ?? order.payment_status;

  const dailyNum = String(order.daily_number).padStart(3, "0");
  const total = formatRupiah(order.total);

  const handleClaimPaid = async () => {
    setIsClaiming(true);
    setClaimError(null);

    try {
      const res = await fetch(`/api/orders/${order.public_token}/claim-paid`, {
        method: "POST",
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setClaimError(data.error || "Gagal memperbarui status. Silakan coba lagi.");
        setIsClaiming(false);
        return;
      }

      const data = await res.json();
      const nextStatus = data.payment_status || "menunggu_verifikasi";
      setLocalClaimedStatus(nextStatus);
      onPaymentStatusChange?.(nextStatus);
    } catch {
      setClaimError("Terjadi kesalahan koneksi. Silakan periksa jaringan dan coba lagi.");
    } finally {
      setIsClaiming(false);
    }
  };

  return (
    <section aria-labelledby="pembayaran-judul" className="surface flex flex-col gap-4 rounded-2xl p-5">
      {/* Header: metode + status bayar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 id="pembayaran-judul" className="text-base font-bold text-ink-900">
            Pembayaran
          </h2>
          <span className="rounded-md bg-cream-100 px-2 py-0.5 text-xs font-bold text-ink-600">
            {order.payment_method === "qris" ? "QRIS" : "Cash"}
          </span>
        </div>
        <PaymentBadge status={paymentStatus} />
      </div>

      {paymentStatus === "lunas" ? (
        /* Sudah lunas: QR, panduan, dan instruksi bayar tidak relevan lagi, cukup konfirmasi. */
        <div
          role="status"
          className="flex flex-col items-center gap-1.5 rounded-xl border border-success/30 bg-success-bg px-4 py-6 text-center"
        >
          <span className="flex size-14 items-center justify-center rounded-full bg-card text-success shadow-card">
            <CheckCircle2 className="size-8" aria-hidden />
          </span>
          <p className="mt-2 font-display text-xl font-bold text-green-900">Pembayaran Lunas</p>
          <p data-testid="payment-total-amount" className="font-display text-3xl font-bold text-green-900 tabular-nums">
            {total}
          </p>
          <p className="mt-1 max-w-xs text-sm text-ink-600">
            {order.payment_method === "qris"
              ? "Pembayaran QRIS kamu sudah diverifikasi kasir. Terima kasih!"
              : "Pembayaran tunai kamu sudah diterima kasir. Terima kasih!"}
          </p>
        </div>
      ) : (
        <>
          {/* Total yang harus dibayar */}
          <div className="rounded-xl bg-cream-100 px-4 py-3.5">
            <p className="text-sm font-medium text-ink-600">Total yang harus dibayar</p>
            <p
              data-testid="payment-total-amount"
              className="font-display text-3xl font-bold text-green-900 tabular-nums"
            >
              {total}
            </p>
            {order.payment_method === "qris" && paymentStatus === "belum_bayar" && (
              <p className="mt-1 text-xs font-medium text-brown-700">
                Masukkan nominal persis {total} saat transfer
              </p>
            )}
          </div>

          {order.payment_method === "qris" && (
            <div className="flex flex-col gap-4">
              {qrisImageUrl ? (
                <QrisImage src={qrisImageUrl} total={total} />
              ) : (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning-bg p-4 text-sm"
                >
                  <AlertTriangle className="size-5 shrink-0 text-warning" aria-hidden />
                  <div>
                    <p className="font-semibold text-warning">QRIS digital belum tersedia di layar</p>
                    <p className="mt-0.5 text-sm text-ink-600">
                      Silakan scan QRIS fisik di meja kasir atau bayar langsung secara tunai.
                    </p>
                  </div>
                </div>
              )}

              {/* Panduan pembayaran QRIS: hanya relevan sebelum pelanggan menyatakan sudah bayar. */}
              {paymentStatus === "belum_bayar" && (
                <div>
                  <p className="text-sm font-semibold text-ink-900">Cara membayar dengan QRIS</p>
                  <ol className="mt-2 flex flex-col gap-2.5 text-sm text-ink-600">
                    {[
                      <>Buka aplikasi m-banking atau e-wallet apa saja (DANA, GoPay, OVO, ShopeePay, dan lainnya).</>,
                      <>Scan kode QR di atas, atau simpan gambarnya lalu pilih dari galeri.</>,
                      <>
                        Ketik nominal persis <strong className="text-ink-900">{total}</strong>.
                      </>,
                      <>
                        Setelah berhasil, ketuk <strong className="text-ink-900">Saya sudah bayar</strong>.
                      </>,
                    ].map((step, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-800">
                          {i + 1}
                        </span>
                        <span className="pt-0.5">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {claimError && (
                <p role="alert" className="text-center text-sm font-medium text-danger">
                  {claimError}
                </p>
              )}

              {paymentStatus === "belum_bayar" && (
                <div className="flex flex-col gap-2">
                  <Button
                    type="button"
                    variant="accent"
                    size="lg"
                    disabled={isClaiming}
                    onClick={handleClaimPaid}
                    className="w-full rounded-xl text-base font-bold"
                  >
                    {isClaiming ? "Mengonfirmasi..." : "Saya sudah bayar"}
                  </Button>
                  <p className="text-center text-xs text-ink-600">
                    Ketuk setelah transfer di aplikasimu berhasil.
                  </p>
                </div>
              )}

              {paymentStatus === "menunggu_verifikasi" && (
                <div className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning-bg p-4">
                  <Clock className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
                  <div>
                    <p className="font-bold text-ink-900">Menunggu verifikasi kasir</p>
                    <p className="mt-1 text-sm text-ink-600">
                      Kasir sedang mencocokkan pembayaranmu di DANA Bisnis. Status akan berubah otomatis setelah
                      dicek.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {order.payment_method === "cash" && (
            <div className="flex flex-col gap-3">
              <div className="flex items-start gap-3 rounded-xl border border-line bg-cream-50 p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brown-100 text-brown-700">
                  <Banknote className="size-5" aria-hidden />
                </span>
                <div className="flex-1">
                  <p className="font-bold text-ink-900">Bayar di kasir</p>
                  <p className="mt-1 text-sm text-ink-600">
                    Sebutkan nama <strong className="font-semibold text-ink-900">{order.customer_name}</strong> dan
                    nomor antrean <strong className="font-bold text-green-900">#{dailyNum}</strong> saat membayar atau
                    mengambil makanan.
                  </p>
                </div>
              </div>

              {paymentStatus === "belum_bayar" && (
                <p className="text-center text-xs text-ink-600">
                  Kasir akan menandai pesanan lunas saat uang tunai diterima.
                </p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}

function PaymentBadge({ status }: { status: "belum_bayar" | "menunggu_verifikasi" | "lunas" }) {
  if (status === "lunas") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-success-bg px-2.5 py-1 text-xs font-semibold text-success">
        <CheckCircle2 className="size-3.5" aria-hidden />
        Lunas
      </span>
    );
  }
  if (status === "menunggu_verifikasi") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-bg px-2.5 py-1 text-xs font-semibold text-warning">
        <Clock className="size-3.5" aria-hidden />
        Menunggu Verifikasi
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-danger-bg px-2.5 py-1 text-xs font-semibold text-danger">
      <AlertCircle className="size-3.5" aria-hidden />
      Belum Bayar
    </span>
  );
}

/** Gambar QRIS yang bisa diperbesar (Dialog: Esc, fokus terkunci, tombol tutup) dan disimpan. */
function QrisImage({ src, total }: { src: string; total: string }) {
  return (
    <Dialog>
      <div className="flex flex-col items-center gap-3">
        <DialogTrigger asChild>
          <button
            type="button"
            aria-label="Perbesar gambar QRIS"
            className="group relative flex size-60 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-3 transition hover:border-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 sm:size-64"
          >
            <img src={src} alt="Kode QRIS DANA Bisnis Rumah Makan Sipil" className="size-full object-contain" />
            <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-ink-900/80 px-2.5 py-1 text-xs font-semibold text-white transition group-hover:bg-ink-900">
              <Maximize2 className="size-3.5" aria-hidden />
              Perbesar
            </span>
          </button>
        </DialogTrigger>

        <Button asChild variant="outline" className="h-11 gap-2 rounded-full px-5 text-sm">
          <a href={src} download={QRIS_DOWNLOAD_NAME} target="_blank" rel="noreferrer">
            <Download className="size-4" aria-hidden />
            Simpan QR
          </a>
        </Button>
      </div>

      <DialogContent className="gap-5 sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-green-900">QRIS Rumah Makan Sipil</DialogTitle>
          <DialogDescription>Nominal persis: {total}</DialogDescription>
        </DialogHeader>
        <div className="mx-auto aspect-square w-full max-w-72 overflow-hidden rounded-xl border border-line bg-white p-3">
          <img src={src} alt="Kode QRIS DANA Bisnis ukuran besar" className="size-full object-contain" />
        </div>
        <Button asChild variant="outline" className="w-full gap-2">
          <a href={src} download={QRIS_DOWNLOAD_NAME} target="_blank" rel="noreferrer">
            <Download className="size-4" aria-hidden />
            Unduh gambar QRIS
          </a>
        </Button>
      </DialogContent>
    </Dialog>
  );
}
