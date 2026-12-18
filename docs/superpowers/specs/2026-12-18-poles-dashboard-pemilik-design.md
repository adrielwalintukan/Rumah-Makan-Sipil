# Rancangan: poles dashboard pemilik untuk hari pertama di warung

Issue: #77 · Status: disetujui pemilik proyek (2026-12-18)

## Maksud

Penjual hanya satu orang, yang memasak sekaligus jadi kasir. Ia belum pernah memakai dashboard saat warung buka, karena uji coba #26 belum dilakukan. Tujuannya agar penjual bisa menangani pesanan dengan sesedikit mungkin bingung dan sesedikit mungkin berhenti memasak, di HP maupun tablet.

## Tujuan

- Audit dashboard pemilik dengan menjalani satu "shift" uji, lalu perbaiki yang mengganjal.
- Info yang dibutuhkan saat memasak terlihat sekilas: item, catatan, cara bayar, dan status bayar (terutama "menunggu verifikasi" QRIS).
- Aksi utama mudah diketuk (minimal 44 px, AGENTS.md §8 butir 9).

## Bukan tujuan

- Mengubah status pesanan atau status bayar, aturan bisnis, API, maupun database.
- Fitur "Fase berikutnya": QRIS otomatis, printer, jam buka otomatis, dan lainnya.
- Dependency baru.

## Anti-tujuan

- Merombak tampilan yang baru dirilis di #75 tanpa temuan konkret.
- Membuat pesanan uji di database produksi.

## Batasan

- Data uji hanya di Supabase lokal (Docker), memakai data sintetis dan akun pemilik uji dari fixture E2E.
- Lebar yang dicek: 360 px, 768 px, dan desktop, ditambah keyboard dan reduced-motion.

## Pendekatan

| Pendekatan | Kelebihan / kekurangan | Keputusan |
|---|---|---|
| Audit lalu poles dashboard pemilik | Tepat sasaran untuk hari pertama, masih dalam scope v1; butuh Docker | **Dipilih** |
| Jam buka otomatis (#30) | Menghapus satu toggle harian; tetapi menambah scope dan butuh migrasi | Tidak dipilih |
| Panduan cetak untuk penjual | Murah, tetapi tidak mengubah aplikasi | Tidak dipilih |

## Skenario audit

1. Login pemilik, aktifkan suara, buka toko.
2. Pesanan baru masuk: cash makan di sini, QRIS bungkus dengan catatan, dan pesanan berpilihan.
3. Mulai masak, Siap, Lunas (cash), lalu Selesai.
4. Pelanggan menekan "Saya sudah bayar" (QRIS): kartu harus menonjol; uji "Lunas" dan "Pembayaran belum masuk".
5. Batal dengan alasan.
6. Muat ulang halaman: cek bunyi, filter, dan urutan kartu.
7. Ramai: sekitar 8 pesanan aktif sekaligus; cek bahwa pesanan baru tidak tertimbun.
8. Koneksi putus lalu tersambung lagi.

## Diserahkan ke pengerja

- Bentuk perbaikan per temuan, dengan perubahan sekecil mungkin.
- Temuan yang menyentuh alur atau aturan dicatat sebagai "perlu keputusan" dan tidak dikerjakan.

## Hasil

Satu PR ke `development` dengan daftar temuan berlabel (diperbaiki / sengaja dibiarkan / perlu keputusan) dan tes untuk perubahan perilaku.

## Temuan audit (2026-12-18)

Audit dijalankan di Supabase lokal (Podman, port terpisah) dengan data sintetis: 8 pesanan aktif ditambah pesanan baru yang masuk lewat realtime. Akunnya akun pemilik uji, dan lebarnya 360 px, 768 px, dan 1280 px.

| Id | Temuan | Dampak ke penjual | Label |
|---|---|---|---|
| T1 | Pesanan baru lewat realtime membuat dashboard crash ("halaman sulit dihubungi"). Soket realtime join sebelum sesi terpasang, sehingga RLS mengirim payload kosong + error 401. Sebelumnya tertutupi karena channel dipasang ulang setiap tombol suara ditekan. | Dashboard mati saat pesanan masuk | Diperbaiki (`34295d9`): token sesi dipasang sebelum subscribe; payload tidak lengkap memicu muat ulang daftar |
| T2 | Suara tidak diingat setelah muat ulang | Pesanan masuk tanpa bunyi | Diperbaiki (Task 2) |
| T3 | Catatan `text-xs` miring; tombol tutup error 32 px | Sulit dibaca/diketuk | Diperbaiki (Task 3); catatan 100 karakter tanpa spasi terbungkus di 360 px dan kolom kanban 229 px |
| T4 | Tampilan "Semua" di HP tidak menampilkan status masak; status hanya tersirat dari tombol aksi berikutnya ("Mulai Masak" / "Siap Diambil") | Penjual harus menebak tahap pesanan | Perlu keputusan |
| T5 | Klaim "Saya sudah bayar" tidak berbunyi/tidak disorot, hanya pill "Perlu Verifikasi" | Klaim bayar bisa terlewat saat memasak | Perlu keputusan |
| T6 | Status "Terputus" sesaat di muatan pertama mode dev | Tidak terjadi di build produksi (kompilasi dev) | Sengaja dibiarkan |

Dicek dan berfungsi: Belum Masuk → Belum Bayar, Tandai Lunas, Mulai Masak → Siap Diambil, dialog batal dengan alasan (semua tombol 44 px, dialog tidak meluap di 360 px), banner suara dan ketukan pertama setelah muat ulang, tidak ada overflow horizontal di tiga lebar.
