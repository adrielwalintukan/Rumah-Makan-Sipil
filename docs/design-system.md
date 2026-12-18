# Design System — Rumah Makan Sipil

Arah desain: **clean, modern, hangat, mudah dipakai dengan satu tangan.** Identitas diambil dari banner menu: hijau tua, coklat, krem, judul serif tebal, dan tagline "Makan Enak, Setiap Hari". Tampilan memakai foto makanan sungguhan dan permukaan solid; **tanpa ornamen template** (kaca/blur, pita teks berjalan, panggung 3D, ilustrasi mengambang). Animasi dipakai sebagai **umpan balik** atas aksi dan perubahan status, bukan hiasan berulang.

Dokumen terkait: [PRD](PRD.md) · [User Flows](user-flows.md)

---

## 1. Prinsip

1. **Mobile-first.** Rancang untuk lebar 360–430 px, lalu lebarkan untuk tablet/desktop.
2. **Satu aksi utama per layar.** Tombol utama selalu besar, hijau, dan mudah dijangkau jempol (bagian bawah layar).
3. **Status harus terbaca sekilas.** Warna + ikon + teks, jangan hanya warna.
4. **Hangat, bukan ramai.** Banyak ruang kosong krem, aksen coklat secukupnya.
5. **Foto opsional.** Semua komponen harus tetap rapi dengan atau tanpa foto.
6. **Gerak = umpan balik.** Setiap animasi menjawab aksi pengguna atau perubahan data (item masuk keranjang, status pesanan berubah, tab aktif pindah).

## 2. Warna

Diambil dari banner. Tulis sebagai CSS variable / token Tailwind.

### 2.1 Brand

| Token | Hex | Pemakaian |
|---|---|---|
| `green-900` | `#1F3D2B` | Teks judul, bar keranjang |
| `green-800` | `#264A34` | Teks di atas latar `green-100`/`green-50` |
| `green-700` (**primary**) | `#2E5A3F` | Tombol utama, tab aktif, link |
| `green-600` | `#3A6E4E` | Hover/pressed primary |
| `green-100` | `#E3EDE5` | Latar badge hijau, highlight lembut |
| `green-200` | `#C7DED0` | Border hijau lembut |
| `green-50` | `#F2F7F3` | Latar banner hijau sangat lembut |
| `brown-700` | `#7A4E24` | Teks aksen, harga |
| `brown-500` (**accent**) | `#A86A32` | Ikon kategori, badge aksen, garis dekoratif |
| `brown-100` | `#F1E3D3` | Latar kartu aksen (Paket Dos) |
| `gold-300` / `gold-400` | `#F0C987` / `#E3B25C` | Aksen emas di atas latar gelap hero: label, tagline miring, tombol "Lihat menu" |
| `cream-50` (**background**) | `#FBF8F2` | Latar halaman |
| `cream-100` | `#F4EEE3` | Latar section, placeholder foto |
| `cream-200` | `#E9E0CF` | Skeleton di atas `cream-100`, hover chip krem |
| `white` (**surface**) | `#FFFFFF` | Kartu, sheet, input |

### 2.2 Netral

| Token | Hex | Pemakaian |
|---|---|---|
| `ink-900` | `#1C1B18` | Teks utama |
| `ink-600` | `#5C5A54` | Teks sekunder |
| `ink-400` | `#9A978F` | **Hanya** latar/border nonaktif (kontras ±2,8:1, tidak untuk teks). Placeholder memakai `ink-600` 70% |
| `line` | `#E7E1D6` | Garis pemisah, border kartu |

### 2.3 Status

| Token | Hex (teks / latar) | Arti |
|---|---|---|
| `info` | `#1E5AA8` / `#E4EEFB` | **Baru** |
| `warning` | `#A15C00` / `#FDF0D9` | **Dimasak**, **Menunggu verifikasi** |
| `success` | `#1F7A45` / `#E2F3E8` | **Siap**, **Lunas** |
| `danger` | `#B42318` / `#FDE7E5` | **Belum bayar**, **Batal**, error |
| `muted` | `#5C5A54` / `#EEEBE5` | **Selesai**, **Habis** |

Semua pasangan teks/latar di atas memenuhi kontras **WCAG AA (≥ 4.5:1)**. Jika mengubah warna, cek ulang kontrasnya.

## 3. Tipografi

| Peran | Font | Catatan |
|---|---|---|
| Display / judul | **Fraunces** (Google Fonts), 700–800 | Serif tebal seperti logo "SIPIL". Hanya untuk nama toko, judul halaman, dan nomor antrean |
| Teks & UI | **Plus Jakarta Sans** (Google Fonts), 400/500/600/700 | Bersih, modern, buatan Indonesia |
| Angka (harga, total) | Plus Jakarta Sans + `font-variant-numeric: tabular-nums` | Angka rata agar mudah dibandingkan |

Skala (mobile → desktop):

| Token | Ukuran / line-height | Pemakaian |
|---|---|---|
| `display` | 40/44 → 48/52 | Nomor antrean (#007) |
| `h1` | 28/34 → 32/38 | Judul halaman |
| `h2` | 22/28 | Judul section/kategori |
| `h3` | 18/24, 600 | Nama menu, judul kartu |
| `body` | 16/24 | Teks umum (**jangan di bawah 16 px pada input** agar iOS tidak zoom) |
| `small` | 14/20 | Deskripsi, meta |
| `caption` | 12/16, 500 | Badge, label |

Format harga: **`Rp15.000`** (titik ribuan, tanpa desimal). Pada daftar menu yang padat boleh memakai `15rb`, tetapi di checkout & struk selalu pakai format lengkap.

## 4. Spacing, radius, bayangan

- **Spacing** kelipatan 4 px: `4, 8, 12, 16, 20, 24, 32, 40, 48`.
- **Gutter halaman**: 16 px (mobile), 24 px (tablet), 32 px (desktop).
- **Radius**: `sm 8px` (badge, input), `md 12px` (tombol), `lg 16px` (kartu), `xl 24px` (bottom sheet atas), `full` (chip, avatar).
- **Permukaan**: utilitas `surface` (latar `card`, border `line`, bayangan `card`) untuk kartu keranjang, checkout, dan lacak. Tidak ada efek kaca/blur.
- **Bayangan**: `card: 0 1px 2px rgb(31 61 43 / 0.06), 0 2px 8px rgb(31 61 43 / 0.06)` dan `sheet: 0 -8px 24px rgb(31 61 43 / 0.12)`. Bayangan tipis saja, karena border `line` sudah cukup memisahkan.

## 5. Ikon & ilustrasi

- Ikon: **Lucide** (sudah dipakai shadcn/ui), stroke 2, ukuran 20/24 px.
- Ikon kategori (Makanan = sendok-garpu, Minuman = cangkir) dalam lingkaran `brown-500`, seperti di banner.
- **Placeholder foto menu**: latar `cream-100`, ikon kategori `brown-500` 40% opacity di tengah, dan inisial nama menu dalam Fraunces. Placeholder ini terlihat disengaja, bukan "gambar rusak".

## 6. Komponen

### 6.1 Tombol

| Varian | Tampilan | Pemakaian |
|---|---|---|
| Primary | Latar `green-700`, teks putih | Aksi utama (Tambah, Pesan Sekarang, Mulai masak) |
| Secondary | Border `green-700`, teks `green-700`, latar putih | Aksi kedua (Lihat QRIS, Riwayat) |
| Accent | Latar `brown-700`, teks putih | **Lunas**, Pesan via WhatsApp |
| Ghost | Tanpa latar, teks `ink-600` | Batal kecil, tutup |
| Danger | Teks/border `danger` | Batal pesanan, hapus |

Teks putih di atas `brown-500` hanya ±4,4:1 (gagal AA), jadi tombol Accent memakai `brown-700` (±7:1); `brown-500` tetap untuk ikon & dekorasi.

Tinggi minimal **48 px** (mobile) dan target sentuh ≥ **44×44 px**. State: hover, pressed (sedikit lebih gelap + `scale(0.98)`), disabled (opacity 40%), loading (spinner + label tetap).

### 6.2 Kartu menu (pelanggan)

Dua tata letak dengan ukuran yang **sama**, sehingga daftar tetap rapi walau hanya sebagian menu punya foto:

```
┌──────────────────────────────────────────┐
│ ┌──────┐ Cotto Ayam                      │
│ │ foto │ Laksa / Mie / Nasi              │
│ │ 1:1  │                                 │
│ └──────┘ Rp15.000                 [ + ]  │
└──────────────────────────────────────────┘
```

- Kartu `radius-2xl`, border `line`, padding 12 px. Foto/placeholder **persegi 96 px** (≥ 640 px: **112 px**) di kiri dengan sudut `radius-xl`, `object-fit: cover`. Ukuran dikunci agar kartu dengan & tanpa foto sama.
- Menu **berfoto**: foto adalah tombol "Lihat foto {nama}" yang membuka dialog foto besar; Esc/klik luar menutup.
- Nama adalah tombol yang direntangkan menutupi seluruh kartu (ketuk di mana saja = tambah/pilih). Tombol foto, `+`, dan stepper berada di atasnya.
- Tombol `+` bulat 44 px `green-700`. Saat ditekan, titik hijau **terbang ke keranjang** (`lib/fly-to-cart.ts`, WAAPI) lalu bar/panel keranjang berdenyut. Jika item sudah di keranjang, tombol berubah menjadi stepper `– 2 +` (tombol 44 px).
- **Habis**: foto abu-abu, badge `muted` "Habis", tombol hilang.
- Tablet/desktop: grid 2 kolom dengan tata letak tetap horizontal.

### 6.3 Bottom sheet pilihan menu

- Muncul dari bawah (radius atas `xl`), tinggi maks. 90% layar. *Handle* di atas bisa **ditarik ke bawah untuk menutup** (lepas > 110 px atau sentakan cepat), selain tombol Tutup dan Esc.
- Isi: foto 16:9 (jika ada), nama, harga dasar, grup pilihan (radio untuk *pilih satu*, checkbox untuk *tambahan*), badge **Wajib** (`warning`) yang berubah jadi centang `success` saat terpenuhi, textarea catatan.
- Tombol sticky di bawah: **"Tambah · Rp18.000"** (harga ikut berubah).

### 6.4 Keranjang sticky

- Bar mengambang di bawah layar (< 1024 px) saat keranjang tidak kosong: `green-900`, radius `2xl`, berisi ikon tas, "**3 item**" di atas total, dan "Lihat keranjang →". Muncul dengan pegas dari bawah; angka jumlah berdenyut tiap bertambah. Pembaca layar membaca "3 item · Rp32.000".
- Memperhitungkan *safe area* iPhone (`env(safe-area-inset-bottom)`).
- Desktop (≥ 1024 px): keranjang tampil sebagai panel kanan yang menempel.

### 6.5 Badge status

Bentuk *pill* (radius full), ikon kecil + teks `caption`, dengan warna sesuai §2.3.

| Status masak | Ikon | | Status bayar | Ikon |
|---|---|---|---|---|
| Baru | `bell` | | Belum bayar | `circle-alert` |
| Dimasak | `flame` | | Menunggu verifikasi | `clock` |
| Siap | `check-circle` | | Lunas | `badge-check` |
| Selesai | `check` | | | |
| Batal | `x-circle` | | | |

### 6.6 Kartu pesanan (dashboard)

```
┌───────────────────────────────────────────┐
│ #007  Budi              🍽 Makan di sini   │
│ 12:41 · 3 menit lalu                      │
│───────────────────────────────────────────│
│ 2× Mie (Goreng, + Telur)                  │
│    “tidak pedas”                          │
│ 1× Teh Manis (Dingin)                     │
│───────────────────────────────────────────│
│ Rp25.000   [QRIS · Menunggu verifikasi]   │
│ [ Tandai Lunas ]                          │
│ [          Mulai Masak  →              ]  │
└───────────────────────────────────────────┘
```

- Nomor antrean memakai Fraunces 28 px. Catatan pelanggan ditulis tegak (bukan miring), ukuran `small`, dengan latar `brown-100` agar tidak terlewat; kata panjang dipatahkan agar tidak keluar dari kartu.
- Garis kiri 4 px berwarna status bayar (merah = belum bayar, kuning = menunggu verifikasi, hijau = lunas).
- Pesanan baru: cincin `info` + label "Baru masuk" dan bunyi; kartu masuk/keluar kolom dengan animasi posisi.
- Batal adalah tombol ikon 44 px di pojok kanan atas (dengan dialog konfirmasi).
- Tombol aksi: aksi masak utama (Mulai masak → Siap → Selesai) **penuh lebar, tinggi 48 px** di baris paling bawah (zona jempol). Aksi bayar/batal ada di baris atasnya, tinggi 44 px. Tombol ini dipakai di dapur, jadi jangan dikecilkan.

### 6.7 Input & form

- Tinggi 48 px, radius `sm`, border `line`. Fokus: border `green-700` + ring 3 px `green-100`.
- Label di atas input (bukan placeholder saja). Pesan error di bawah, warna `danger`, disertai ikon.
- Pilihan Makan di sini/Bungkus dan QRIS/Cash memakai **kartu pilihan besar** (segmented card) dengan ikon, bukan dropdown.

### 6.8 Lain-lain

- **Hero toko** (sinematik): blok `green-900` dengan foto makanan buram + overlay gelap sebagai latar; tepi bawah bergelombang di HP (topeng SVG `.wave-bottom`) dan kartu `radius-3xl` di desktop. Kolom kiri: pill status Buka (titik berdenyut)/Tutup, label "RUMAH MAKAN" dengan garis emas (`gold-300/400`, §2), **SIPIL** raksasa (Fraunces 800, tracking -0,04 em, naik dari balik topeng saat load), tagline **Fraunces miring emas**, layanan bernomor "(01) Makan di sini · (02) Bungkus · (03) Pesan dari HP", dan tombol emas "Lihat menu" ke `#menu`. Kolom kanan: **panggung foto 3D** (`FoodStage`): tiga kartu foto makanan pada kedalaman berbeda (`translateZ`, perspektif 1100 px) yang mengambang, miring mengikuti kursor (mouse saja) dengan kilap cahaya, dan bergoyang pelan di HP; mati bila `prefers-reduced-motion`. Di HP urutannya judul, tagline, foto, lalu layanan/CTA. Rel teks vertikal dekoratif di desktop. Foto di `public/hero/` adalah **foto stok Unsplash** (suasana, bukan masakan toko); ganti dengan foto menu asli bila ada. Hero ini sengaja dipertahankan dari desain sebelumnya atas keputusan pemilik; ornamen template lain (marquee, efek kaca) tetap dibuang. Tanpa rating/jam buka/lokasi karangan.
- **Judul bagian menu**: nama kategori Fraunces dengan jumlah menu di kanan.
- **Cara pesan** (di bawah menu): blok `cream-100` `radius-3xl` dengan tiga langkah berikon dan nomor kecil.
- **Bar ringkas toko**: saat hero tergulir keluar layar, bar `green-900` setinggi 56 px (sudut bawah `radius-2xl`, pola titik, bayangan) turun dari atas (geser + pudar 300 ms, tanpa animasi bila `prefers-reduced-motion`) dan tetap menempel di atas: "RUMAH MAKAN" kecil + **SIPIL** (Fraunces) di kiri, pill Buka/Tutup di kanan. Bar naik lagi saat hero terlihat kembali. Bar hanya hiasan (`aria-hidden`), judul asli tetap `h1` di hero.
- **Banner geser** (di bawah hero): carousel *scroll-snap* tanpa library. Slide `radius-2xl`, min. 160 px, satu banner selebar konten. Urutan: **menu unggulan** pilihan pemilik (D12; foto menu di sisi kanan, tombol **Tambah**/**Pilih** dengan logika kartu menu; Habis disembunyikan, tanpa tombol saat toko tutup), lalu **Paket Dos** (`brown-700`, tombol WhatsApp, P9), **Pesan dari HP** (`green-700`, mockup HP berisi screenshot halaman, tombol "Lihat menu" berikon panah), dan **QRIS atau tunai** (`cream-100`, kartu QR **contoh** berlabel "CONTOH"). Latar tiap banner diberi pola titik halus dan cahaya di pojok, dan ilustrasi berdiri di atas lingkaran sorot. Tombol WhatsApp memakai logo asli di lingkaran `#25D366` (satu-satunya warna di luar token, hanya untuk logo pihak ketiga). Indikator titik (target 44 px), panah di ≥ 640 px, geser otomatis tiap 4,5 detik; berhenti saat hover, berhenti permanen begitu disentuh/difokus, dan tidak otomatis bila `prefers-reduced-motion`.
- **Halaman lacak**: nomor antrean besar (Fraunces), blok status, dan **progres 4 langkah** (Diterima → Dimasak → Siap → Selesai) yang garisnya terisi beranimasi; progres `aria-hidden` karena region status sudah diumumkan. Status **Siap** tampil sebagai banner `green-700` penuh dengan ikon lonceng bergoyang. Zoom QRIS memakai komponen Dialog (Esc, fokus terkunci). Desktop: dua kolom (status + rincian kiri, pembayaran kanan menempel).
- **Checkout** desktop: dua kolom; ringkasan + total + tombol pesan di kanan dan menempel. HP: total + tombol menempel di bawah.
- **Tab kategori**: chip horizontal yang bisa digeser dan *sticky* tepat di bawah bar ringkas toko (`top` 56 px); lompatan ke kategori memberi ruang agar judul kategori tidak tertutup. Indikator aktif `green-700` **meluncur** antar-chip (`layoutId`).
- **Banner suara mati** (Pesanan Live): muncul di atas daftar selama suara mati, kecuali pemilik mematikannya sendiri. Warna status `warning` (§2.3) dengan `role="status"`, teks "Suara pesanan mati. Pesanan baru tidak akan berbunyi.", dan tombol "Nyalakan suara" 44 px di kanan (wrap ke bawah di HP).
- **Login pemilik**: desktop terbagi dua (foto menu dengan nama toko | form); HP hanya form. Tombol tampilkan/sembunyikan sandi 44 px.
- **Kelola Menu**: ≥ 1280 px satu baris per menu (foto, nama/harga, saklar Tersedia/Habis, Banner, Ubah, Hapus, urutan); di bawahnya dua baris, dan di HP tombol Banner/Ubah/Hapus hanya ikon dengan `aria-label`.
- **Kartu statistik** (laporan): label `small` *sentence/title case* (tanpa huruf kapital semua) + angka besar tabular.
- **Empty state**: ilustrasi ikon sederhana + kalimat ramah ("Belum ada pesanan. Santai dulu ☕").
- **Toast**: muncul di atas, hilang otomatis setelah 3 detik.
- **Skeleton loading** berwarna `cream-100` (atau `cream-200` bila di atas permukaan `cream-100`) untuk daftar menu & pesanan.

## 7. Layout & breakpoint

| Breakpoint | Lebar | Pelanggan | Dashboard |
|---|---|---|---|
| Mobile | < 640 px | 1 kolom, keranjang sticky bawah | Navigasi **bottom tab** (Pesanan, Menu, Keuangan, Lainnya; **Lainnya** membuka *bottom sheet* berisi Riwayat, Laporan, Poster QR, Pengaturan), pesanan 1 kolom dengan filter status |
| Tablet | 640–1023 px | Grid menu 2 kolom | Navigasi tetap **bottom tab**; pesanan **kanban 3 kolom mulai 768 px** (Baru / Dimasak / Siap) |
| Desktop | ≥ 1024 px | Menu + keranjang sebagai panel kanan; checkout & lacak dua kolom | **Sidebar kiri** + kanban 3 kolom |

## 8. Gerak (motion)

- Library: **Motion** (`motion/react`). `MotionProvider` di root memasang `MotionConfig reducedMotion="user"`, jadi animasi transform otomatis mati bila `prefers-reduced-motion`; animasi CSS dimatikan oleh blok reduced-motion di `app/globals.css`.
- Durasi 150–300 ms atau pegas (`stiffness` ±400, `damping` ±30); tidak ada animasi dekoratif berulang selain titik status Buka dan langkah aktif progres (keduanya `motion-reduce:animate-none`).
- Yang dianimasikan: indikator tab/sidebar/filter yang meluncur, item terbang ke keranjang + denyut bar, bar keranjang muncul dengan pegas, baris keranjang keluar saat dihapus, bottom sheet bisa ditarik, kartu pesanan masuk/keluar kolom, perubahan status di halaman lacak.

## 9. Aksesibilitas

- Kontras teks ≥ 4.5:1, target sentuh ≥ 44 px (termasuk tombol tutup Dialog dan toast), dan fokus keyboard selalu terlihat.
- Semua ikon-saja punya `aria-label`. Status tidak hanya dibedakan lewat warna.
- Perubahan status di halaman lacak diumumkan dengan `aria-live="polite"`.
- `lang="id"` di root dokumen.

## 10. Gaya bahasa (copy)

- Bahasa Indonesia santai dan sopan, memakai "kamu" untuk pelanggan.
- Singkat dan jelas: "Pesan Sekarang", "Saya sudah bayar", "Pesanan kamu siap! Silakan ambil di kasir."
- Hindari istilah teknis ("Gagal memuat data, coba lagi" — bukan "Error 500").

## 11. Implementasi (Tailwind + shadcn/ui)

- Token warna ada di `app/globals.css` (Tailwind v4 `@theme`, tanpa `tailwind.config`): kelas memakai nama token dokumen ini (`bg-green-700`, `text-brown-700`, `bg-cream-50`, `bg-danger-bg`, …), dan palet `green` bawaan Tailwind dinonaktifkan agar tidak tercampur. **Hanya pakai token yang tercantum di dokumen ini.** Langkah yang tidak ada (mis. `ink-700`, `green-300`, `brown-50`) tidak menghasilkan style apa pun, dan palet bawaan Tailwind (`amber-*`, `red-*`, …) tidak dipakai; gunakan token status `warning` / `danger`.
- Variabel shadcn dipetakan ke token brand: `--primary` = `green-700`, `--background` = `cream-50`, `--border` = `line`. `--accent` shadcn adalah latar *hover* (`green-100`), **bukan** warna aksen coklat. Untuk coklat, pakai kelas `brown-*` atau varian tombol `accent`.
- Font dimuat via `next/font/google` (Fraunces, Plus Jakarta Sans) dengan `display: swap`.
- v1 hanya memakai **tema terang** (warung, layar di bawah cahaya). Tema gelap bisa ditambahkan nanti lewat token yang sama.

### Foto stok menu sementara

Menu yang belum punya foto memakai foto stok Unsplash dari `public/menu` (foto sampul hero dan panel login juga dari sini) (dipetakan per nama lewat `lib/menu-stock.ts`, hanya di sisi pelanggan; admin tetap menampilkan placeholder). Foto stok juga bisa diketuk untuk dilihat besar (dialog yang sama dengan foto asli). Foto asli pemilik (`image_url`) selalu menang. Hapus `lib/menu-stock.ts` dan `public/menu` bila foto asli sudah lengkap.
