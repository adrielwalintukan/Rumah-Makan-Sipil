import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Login Pemilik · Rumah Makan Sipil",
  description: "Masuk ke dashboard pemilik Rumah Makan Sipil.",
};

export default function AdminLoginPage() {
  return (
    <main className="min-h-dvh bg-cream-50 lg:grid lg:grid-cols-2">
      {/* Panel foto (desktop saja): foto menu sungguhan, bukan ilustrasi. */}
      <div className="relative hidden overflow-hidden lg:block">
        <Image src="/menu/nasi-campur.jpg" alt="" fill sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-green-900/90 via-green-900/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-10 xl:p-14">
          <p className="font-display text-4xl leading-tight font-bold text-cream-50">Rumah Makan Sipil</p>
          <p className="mt-3 max-w-md text-lg text-cream-100">
            Terima pesanan, cek pembayaran, dan pantau penjualan harian dari satu dashboard.
          </p>
        </div>
      </div>

      <div className="flex min-h-dvh flex-col px-4 py-4 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 self-start rounded-full pr-3 text-sm font-semibold text-ink-600 transition-colors hover:text-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Kembali ke menu
        </Link>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 py-8">
          <div>
            <span
              aria-hidden
              className="flex size-12 items-center justify-center rounded-2xl bg-green-700 font-display text-2xl font-bold text-white"
            >
              R
            </span>
            <h1 className="mt-5 font-display text-3xl font-bold text-green-900">Masuk ke dashboard</h1>
            <p className="mt-2 text-ink-600">Khusus pemilik Rumah Makan Sipil untuk mengelola pesanan, menu, dan laporan.</p>
          </div>

          <LoginForm />

          <p className="flex items-start gap-2 text-sm text-ink-600">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden />
            Pendaftaran akun publik dimatikan. Hanya akun pemilik terdaftar yang dapat masuk.
          </p>
        </div>
      </div>
    </main>
  );
}
