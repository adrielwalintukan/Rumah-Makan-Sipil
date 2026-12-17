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
