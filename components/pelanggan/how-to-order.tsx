import { ClipboardList, ScanLine, UtensilsCrossed } from "lucide-react";

/** Cara pesan: tiga langkah dari alur di PRD/user-flows (pilih menu, bayar QRIS atau tunai, pantau nomor antrean). */
const STEPS = [
  { icon: UtensilsCrossed, title: "Pilih menu", body: "Ketuk menu favoritmu, atur pilihan dan catatan bila perlu." },
  { icon: ScanLine, title: "Isi nama & bayar", body: "Bayar lewat QRIS dari HP, atau tunai di kasir." },
  { icon: ClipboardList, title: "Pantau pesanan", body: "Dapat nomor antrean dan lihat statusnya langsung dari HP." },
];

export function HowToOrder() {
  return (
    <section aria-labelledby="judul-cara-pesan" className="mt-12 rounded-3xl bg-cream-100 px-5 py-7 sm:px-8 lg:mt-16 lg:px-10 lg:py-9">
      <h2 id="judul-cara-pesan" className="font-display text-2xl font-extrabold text-green-900 sm:text-3xl">
        Cara pesan
      </h2>
      <ol className="mt-5 grid gap-4 sm:grid-cols-3 sm:gap-6">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-3.5 sm:flex-col sm:gap-3">
            <span className="relative flex size-11 shrink-0 items-center justify-center rounded-2xl bg-card text-green-700 shadow-card">
              <s.icon className="size-5" aria-hidden />
              <span
                aria-hidden
                className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-green-700 text-[11px] font-bold text-cream-50"
              >
                {i + 1}
              </span>
            </span>
            <div>
              <h3 className="font-bold text-ink-900">{s.title}</h3>
              <p className="mt-0.5 text-sm text-ink-600">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
