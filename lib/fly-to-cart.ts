/**
 * Umpan balik "masuk keranjang" (design-system §8): titik hijau melambung dari tombol Tambah ke target
 * keranjang yang terlihat (`[data-cart-target]`: bar keranjang HP atau panel keranjang desktop), lalu
 * target berdenyut sekali. Murni dekoratif: dilewati bila reduced-motion atau target belum tampil
 * (mis. item pertama, saat bar keranjang baru muncul).
 */
export function flyToCart(from: Element) {
  if (typeof window === "undefined" || typeof document.body.animate !== "function") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const target = Array.from(document.querySelectorAll<HTMLElement>("[data-cart-target]")).find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
  });
  if (!target) return;

  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = 18;
  const startX = a.left + a.width / 2 - size / 2;
  const startY = a.top + a.height / 2 - size / 2;
  const dx = b.left + Math.min(b.width / 2, 48) - size / 2 - startX;
  const dy = b.top + b.height / 2 - size / 2 - startY;

  // Sumbu X linear, sumbu Y dipercepat: gabungan keduanya membentuk lengkung parabola alami.
  const outer = document.createElement("div");
  const dot = document.createElement("div");
  outer.setAttribute("aria-hidden", "true");
  Object.assign(outer.style, { position: "fixed", left: `${startX}px`, top: `${startY}px`, zIndex: "60", pointerEvents: "none" });
  Object.assign(dot.style, {
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "9999px",
    background: "var(--color-green-700)",
    boxShadow: "0 0 0 3px #fff, 0 6px 14px rgb(31 61 43 / 0.35)",
  });
  outer.appendChild(dot);
  document.body.appendChild(outer);

  const duration = 560;
  outer.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }], { duration, easing: "linear", fill: "forwards" });
  const flight = dot.animate(
    [
      { transform: "translateY(0) scale(1)" },
      { transform: `translateY(${Math.min(dy, 0) - 60}px) scale(1.1)`, offset: 0.35, easing: "ease-in" },
      { transform: `translateY(${dy}px) scale(0.5)`, opacity: 0.7 },
    ],
    { duration, easing: "ease-out", fill: "forwards" },
  );
  flight.onfinish = () => {
    outer.remove();
    target.animate([{ transform: "scale(1)" }, { transform: "scale(1.04)" }, { transform: "scale(1)" }], {
      duration: 280,
      easing: "ease-out",
    });
  };
}
