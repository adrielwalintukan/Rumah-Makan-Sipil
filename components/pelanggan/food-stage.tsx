"use client";

import { useRef } from "react";
import Image from "next/image";

/** Kartu foto: posisi/ukuran, kedalaman (translateZ), dan kemiringan dasar. */
const CARDS = [
  { src: "/hero/nasi-bali.jpg", pos: "right-[2%] top-[0%] w-[38%] aspect-[3/4] lg:right-[-3%] lg:top-[-3%] lg:w-[32%]", z: -60, rot: 6, delay: "-3s" },
  { src: "/hero/geprek.jpg", pos: "left-[16%] top-[10%] w-[60%] aspect-[4/5] lg:left-[14%] lg:top-[6%] lg:w-[72%]", z: 30, rot: -3, delay: "0s", main: true },
  { src: "/hero/nasi-lauk.jpg", pos: "left-0 bottom-[0%] w-[44%] aspect-square lg:bottom-[2%] lg:w-[42%]", z: 120, rot: 4, delay: "-1.5s" },
] as const;

/**
 * Panggung 3D dari foto makanan asli: lapisan kartu pada kedalaman berbeda dalam perspektif.
 * Miring mengikuti kursor (hanya mouse), idle bergoyang pelan di HP. Animasi mati lewat reduced-motion.
 * shortcut: foto stok dari /public/hero (bukan masakan toko); ganti file dengan foto menu asli kapan saja.
 */
export function FoodStage({ className = "" }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);

  function move(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || !root.current || !tilt.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = root.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    tilt.current.style.setProperty("--ry", `${(x - 0.5) * 22}deg`);
    tilt.current.style.setProperty("--rx", `${-(y - 0.5) * 16}deg`);
    tilt.current.style.setProperty("--gx", `${x * 100}%`);
    tilt.current.style.setProperty("--gy", `${y * 100}%`);
  }
  function leave() {
    for (const v of ["--ry", "--rx", "--gx", "--gy"]) tilt.current?.style.removeProperty(v);
  }

  return (
    <div ref={root} onPointerMove={move} onPointerLeave={leave} aria-hidden className={`relative [perspective:1100px] ${className}`}>
      <div className="stage-sway absolute inset-0">
        <div ref={tilt} className="stage3d absolute inset-0">
          {CARDS.map((c) => (
            <div key={c.src} className={`absolute ${c.pos}`} style={{ transform: `translateZ(${c.z}px) rotate(${c.rot}deg)` }}>
              <div
                className="card-float relative size-full overflow-hidden rounded-[1.75rem] shadow-[0_30px_50px_-18px_rgb(0_0_0/0.7)] ring-1 ring-white/30"
                style={{ "--d": c.delay } as React.CSSProperties}
              >
                <Image src={c.src} alt="" fill unoptimized priority={"main" in c} sizes="(min-width: 1024px) 24rem, 60vw" className="object-cover" />
                <div className="glare absolute inset-0" />
                <div className="absolute inset-0 rounded-[1.75rem] ring-1 ring-inset ring-white/20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
