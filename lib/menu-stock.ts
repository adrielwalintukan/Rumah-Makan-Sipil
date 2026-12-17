/**
 * Foto stok sementara (Unsplash, public/menu) untuk menu yang belum punya foto, supaya tampilan pelanggan hidup.
 * Hanya dipakai di sisi pelanggan; foto asli dari pemilik (image_url) selalu menang. Hapus file ini bila foto asli sudah lengkap.
 */
const BY_KEYWORD: [RegExp, string][] = [
  [/campur/i, "nasi-campur"],
  [/telur/i, "nasi-telur"],
  [/tinutuan|miedal|bubur/i, "tinutuan"],
  [/cotto|coto|soto/i, "coto"],
  [/gorengan|bakwan|pisang/i, "gorengan"],
  [/mie|mi\b|bakmi/i, "mie"],
  [/teh/i, "teh"],
  [/kopi|coffee/i, "kopi"],
  [/susu/i, "susu"],
  [/soda|cola|fanta|sprite/i, "soda"],
  [/aqua|air\b|mineral/i, "air"],
];

export function stockPhoto(name: string, category: string): string {
  const hit = BY_KEYWORD.find(([re]) => re.test(name));
  if (hit) return `/menu/${hit[1]}.jpg`;
  return category.toLowerCase().includes("minum") ? "/menu/teh.jpg" : "/menu/nasi-campur.jpg";
}
