/** Cara pesan: tiga langkah dari alur di PRD/user-flows (pilih menu, bayar QRIS atau tunai, pantau nomor antrean). */
const STEPS = [
  { n: "01", title: "Pilih menu", body: "Ketuk tambah pada menu favoritmu, atur pilihan dan catatan bila perlu." },
  { n: "02", title: "Isi data & bayar", body: "Masukkan nama, lalu bayar lewat QRIS atau tunai di kasir." },
  { n: "03", title: "Pantau pesanan", body: "Dapat nomor antrean dan lihat status pesananmu langsung dari HP." },
];

export function HowToOrder() {
  return (
    <section aria-labelledby="judul-cara-pesan" className="relative mt-16 overflow-hidden rounded-3xl bg-green-900 px-6 py-10 text-cream-50 lg:mt-24 lg:px-14 lg:py-16">
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-brown-500/30 blur-3xl" />
      <p className="relative flex items-center gap-3 text-xs font-semibold tracking-[0.4em] text-gold-300">
        <span aria-hidden className="h-px w-8 bg-gold-400" />
        PANDUAN
      </p>
      <h2 id="judul-cara-pesan" className="reveal-mask relative mt-3 font-display text-4xl leading-tight font-bold tracking-tight lg:text-6xl">
        <span>
          Cara <em className="text-gold-300">pesan</em>
        </span>
      </h2>
      <ol className="relative mt-10 grid gap-8 lg:grid-cols-3 lg:gap-10">
        {STEPS.map((s) => (
          <li key={s.n} className="reveal-fade border-t border-white/20 pt-4">
            <span className="font-display text-6xl leading-none font-bold text-gold-400 italic lg:text-7xl">{s.n}</span>
            <h3 className="mt-3 text-xl font-bold">{s.title}</h3>
            <p className="mt-1 max-w-xs text-green-100">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
