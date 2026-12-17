import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderTracker } from "@/components/pelanggan/order-tracker";
import { createServiceClient } from "@/lib/supabase/service";
import { getQrisImageUrl } from "@/lib/storage";

export const metadata: Metadata = { title: "Status Pesanan · Rumah Makan Sipil" };

export function OrderTrackSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat status pesanan"
      className="flex animate-pulse flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6"
    >
      {/* Tombol kembali & judul */}
      <div className="flex items-center gap-3 lg:col-span-2">
        <div className="size-11 rounded-full bg-cream-100" />
        <div className="flex flex-col gap-1.5">
          <div className="h-8 w-44 rounded bg-cream-100" />
          <div className="h-3 w-36 rounded bg-cream-100" />
        </div>
      </div>

      {/* Kartu status: nomor antrean, status, progres */}
      <div className="surface overflow-hidden rounded-2xl lg:col-start-1 lg:row-start-2">
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-2">
              <div className="h-4 w-24 rounded bg-cream-100" />
              <div className="h-14 w-36 rounded bg-cream-100" />
              <div className="h-4 w-40 rounded bg-cream-100" />
            </div>
            <div className="h-7 w-24 rounded-full bg-cream-100" />
          </div>
          <div className="h-[4.5rem] w-full rounded-xl bg-cream-100" />
        </div>
        <div className="grid grid-cols-4 border-t border-line px-5 py-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <div className="size-7 rounded-full bg-cream-100" />
              <div className="h-3 w-12 rounded bg-cream-100" />
            </div>
          ))}
        </div>
      </div>

      {/* Kartu pembayaran */}
      <div className="surface flex flex-col gap-4 rounded-2xl p-5 lg:col-start-2 lg:row-span-2 lg:row-start-2">
        <div className="flex items-center justify-between">
          <div className="h-5 w-28 rounded bg-cream-100" />
          <div className="h-6 w-24 rounded-full bg-cream-100" />
        </div>
        <div className="h-20 w-full rounded-xl bg-cream-100" />
        <div className="mx-auto size-60 rounded-xl bg-cream-100" />
      </div>

      {/* Rincian pesanan */}
      <div className="surface flex flex-col gap-3 rounded-2xl p-5 lg:col-start-1 lg:row-start-3">
        <div className="h-5 w-32 rounded bg-cream-100" />
        {Array.from({ length: 2 }, (_, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="h-4 w-36 rounded bg-cream-100" />
            <div className="h-4 w-16 rounded bg-cream-100" />
          </div>
        ))}
        <div className="flex items-center justify-between border-t border-line pt-3">
          <div className="h-4 w-12 rounded bg-cream-100" />
          <div className="h-6 w-24 rounded bg-cream-100" />
        </div>
      </div>
    </div>
  );
}

export default function OrderTrackPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 pt-4 pb-16 sm:pt-6 lg:max-w-5xl">
      <Suspense fallback={<OrderTrackSkeleton />}>
        <OrderTrackContent params={params} />
      </Suspense>
    </main>
  );
}

async function OrderTrackContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const cleanToken = token?.trim();

  if (!cleanToken) {
    notFound();
  }

  const supabase = createServiceClient();
  const [orderRes, settingsRes] = await Promise.all([
    supabase.rpc("get_order", { token: cleanToken }),
    supabase.from("settings").select("qris_image_path").eq("id", 1).single(),
  ]);

  const order = orderRes.data;
  if (orderRes.error || !order) {
    notFound();
  }

  const rawQrisPath = settingsRes.data?.qris_image_path;
  const qrisImageUrl = getQrisImageUrl(rawQrisPath);

  return <OrderTracker initialOrder={order} qrisImageUrl={qrisImageUrl} />;
}
