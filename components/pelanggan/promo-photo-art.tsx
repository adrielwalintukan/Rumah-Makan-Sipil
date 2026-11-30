import Image from "next/image";

/** Ilustrasi banner berbasis foto asli (dekoratif, aria-hidden oleh pembungkus). Aset di public/promo. */

/** Paket Dos: dua foto kotak dos asli bertumpuk miring. */
export function DosPhotoArt() {
  return (
    <div className="relative h-full w-full max-w-56">
      <div className="absolute top-[14%] left-0 aspect-square w-[66%] -rotate-6 overflow-hidden rounded-xl shadow-xl ring-1 ring-white/50">
        <Image src="/promo/dos-1.jpg" alt="" fill unoptimized sizes="160px" className="object-cover" />
      </div>
      <div className="absolute right-0 bottom-[10%] aspect-square w-[56%] rotate-6 overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-white/50">
        <Image src="/promo/dos-2.jpg" alt="" fill unoptimized sizes="140px" className="object-cover" />
      </div>
    </div>
  );
}

/** Pesan dari HP: bingkai ponsel dengan screenshot halaman ini, utuh di tengah area ilustrasi banner. */
export function PhoneShotArt() {
  return (
    <div className="relative h-full w-full max-w-56">
      <div className="absolute top-1/2 left-1/2 aspect-[9/19] h-[88%] -translate-x-1/2 -translate-y-1/2 rotate-6 overflow-hidden rounded-[1.6rem] border-[5px] border-neutral-900 bg-neutral-900 shadow-2xl ring-1 ring-white/30">
        <Image src="/promo/hp-screen.jpg" alt="" fill unoptimized sizes="130px" className="object-cover object-top" />
        <div className="absolute top-1.5 left-1/2 h-1.5 w-7 -translate-x-1/2 rounded-full bg-neutral-900" />
      </div>
    </div>
  );
}

/** Bayar: kartu QRIS contoh (QR dummy, bukan merchant sungguhan) bergaya standar QRIS. */
export function QrisCardArt() {
  return (
    <div className="relative flex h-full w-full max-w-56 items-center justify-center">
      <div className="w-[58%] rotate-3 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-black/10">
        <div className="flex items-baseline justify-between border-b border-neutral-200 pb-1">
          <span className="text-sm leading-none font-extrabold tracking-tight text-[#e1251b]">QRIS</span>
          <span className="text-[6px] leading-tight text-neutral-500 uppercase">QR Code Standar<br />Pembayaran Nasional</span>
        </div>
        <div className="relative mx-auto my-1.5 aspect-square w-full">
          <Image src="/promo/qris-dummy.svg" alt="" fill unoptimized sizes="120px" />
        </div>
        <p className="text-center text-[8px] leading-tight font-bold text-neutral-900 uppercase">Rumah Makan Sipil</p>
        <p className="text-center text-[6px] leading-tight text-neutral-500">NMID: ID0000000000000 · CONTOH</p>
      </div>
    </div>
  );
}
