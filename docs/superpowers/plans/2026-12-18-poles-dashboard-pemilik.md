# Poles Dashboard Pemilik — Rencana Implementasi

> **Untuk agent pelaksana:** WAJIB memakai superpowers:subagent-driven-development (disarankan) atau superpowers:executing-plans untuk menjalankan rencana ini per tugas. Langkah memakai checkbox (`- [ ]`).

**Tujuan:** penjual bisa menangani pesanan di dashboard tanpa bunyi yang diam-diam mati dan tanpa info penting yang sulit dibaca, di HP maupun tablet.

**Arsitektur:** perubahan hanya di komponen klien dashboard (`components/admin/live-orders-board.tsx`, `components/admin/order-card.tsx`), ditambah satu helper kecil di `lib/sound.ts`. Tidak ada perubahan API, database, atau status pesanan. Audit runtime memakai Supabase lokal.

**Tech stack:** Next.js App Router, TypeScript strict, Tailwind, Motion, Supabase (lokal untuk uji), Vitest (env node), Playwright (viewport HP 360 px).

**Spec:** `docs/superpowers/specs/2026-12-18-poles-dashboard-pemilik-design.md` (issue #77)

## Batasan global

- Status pesanan/bayar, aturan bisnis, API, dan skema database tidak berubah (AGENTS.md §6, §8).
- Tanpa dependency baru; tanpa fitur "Fase berikutnya".
- Target sentuh ≥ 44 px, kontras AA, `prefers-reduced-motion` dihormati (AGENTS.md §8 butir 9).
- Data uji hanya di Supabase lokal; tidak ada tulisan ke project hosted `bvpeysmhfsqliapebivp`.
- Copy UI dalam Bahasa Indonesia; commit Conventional Commits berdeskripsi Bahasa Indonesia, tanpa footer AI.

## Fokus review

1. Halaman dimuat ulang (atau HP mengunci lalu dibuka lagi) setelah suara pernah diaktifkan: penjual harus langsung tahu suara belum menyala, dan satu ketukan di mana saja menyalakannya.
2. Menekan tombol suara tidak boleh memutus langganan realtime (tidak boleh ada pesanan yang terlewat saat channel dipasang ulang).
3. Penjual mematikan suara dengan sengaja: banner peringatan tidak boleh terus muncul mengganggu.
4. Browser tanpa `localStorage` (mode privat): dashboard tetap jalan, suara cukup tidak diingat.
5. Catatan pelanggan yang panjang tetap terbaca dan tidak membuat kartu meluap di kolom kanban ±220 px.

---

### Tugas 1: Audit runtime di Supabase lokal

**Files:**
- Modify: `docs/superpowers/specs/2026-12-18-poles-dashboard-pemilik-design.md` (tambah bagian `## Temuan audit`)

**Interfaces:**
- Produces: tabel temuan (id `T1…Tn`, lokasi, dampak ke penjual, label: diperbaiki / sengaja dibiarkan / perlu keputusan) yang dipakai Tugas 4.

- [ ] **Langkah 1:** pastikan Docker aktif (`docker info`), lalu `npx supabase start -x mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor`. Hasil yang diharapkan: API URL `http://127.0.0.1:54321`.
- [ ] **Langkah 2:** jalankan app terhadap Supabase lokal. Pakai env dari `npx supabase status -o env` yang dioper sebagai variabel proses, bukan dengan mengubah `.env.local`. Buat akun pemilik uji dengan helper yang dipakai `e2e/` (cari `createOwner`/`signIn` di `e2e/helpers` atau fixture). Kredensial tidak ditulis di chat.
- [ ] **Langkah 3:** jalani 8 skenario di spec (bagian "Skenario audit") di lebar 360 px, 768 px, dan 1280 px. Untuk keadaan ramai, buat 8 pesanan aktif lewat `POST /api/orders` lokal.
- [ ] **Langkah 4:** catat temuan ke tabel di spec. Temuan yang sudah tercakup Tugas 2–3 cukup diberi rujukan.
- [ ] **Langkah 5:** commit `docs: catat temuan audit dashboard pemilik`.

### Tugas 2: Suara pesanan diingat dan langganan realtime stabil

**Files:**
- Modify: `lib/sound.ts`
- Modify: `components/admin/live-orders-board.tsx:68-104, 131-186`
- Test: `lib/sound.test.ts` (baru), `e2e/admin-orders.spec.ts`

**Interfaces:**
- Produces: `readSoundPreference(): boolean` dan `writeSoundPreference(on: boolean): void` di `lib/sound.ts`, dengan kunci `"rms_admin_sound"`. Keduanya aman tanpa `window`/`localStorage` (kembali `false` / tidak melakukan apa-apa).

- [ ] **Langkah 1: tes gagal** di `lib/sound.test.ts`:
  - `readSoundPreference` mengembalikan `false` bila `globalThis.localStorage` tidak ada;
  - setelah `writeSoundPreference(true)` dengan stub `localStorage` di `globalThis`, `readSoundPreference()` mengembalikan `true`;
  - `localStorage.getItem` yang melempar error membuat `readSoundPreference()` mengembalikan `false`.
- [ ] **Langkah 2:** `npx vitest run lib/sound.test.ts`. Hasil yang diharapkan: FAIL karena fungsi belum ada.
- [ ] **Langkah 3:** implementasikan kedua fungsi. Di board:
  - simpan status suara juga di `useRef`, lalu baca ref itu di handler INSERT dan hapus `isSoundEnabled` dari dependency `useEffect` realtime, supaya channel tidak dipasang ulang saat tombol suara ditekan;
  - saat mount, bila `readSoundPreference()` bernilai true, pasang listener `pointerdown` sekali (`{ once: true }`) di `document` yang memanggil `soundNotifier.unlock()` lalu menyalakan suara;
  - ganti dua `localStorage.setItem` dengan `writeSoundPreference`.
- [ ] **Langkah 4:** tambahkan banner di atas daftar pesanan (`role="status"`, warna warning) selama suara mati. Teks: "Suara pesanan mati. Pesanan baru tidak akan berbunyi." Tombolnya "Nyalakan suara" (tinggi 44 px) dan memanggil `handleToggleSound`. Banner hanya muncul bila suara belum pernah dimatikan dengan sengaja: `localStorage` bukan `"false"`.
- [ ] **Langkah 5: tes E2E** di `e2e/admin-orders.spec.ts`, tes baru `"suara diingat setelah muat ulang"`:
  - login, lalu banner "Suara pesanan mati" terlihat;
  - klik "Nyalakan suara", lalu banner hilang dan tombol suara `aria-pressed="true"`;
  - `page.reload()`, klik `body`, lalu tombol suara kembali `aria-pressed="true"`;
  - matikan lewat tombol suara, lalu `page.reload()`, maka banner tidak muncul.
  - Sesuaikan juga dua tes yang mencari `/Aktifkan Suara/` bila nama tombol berubah. Nama tombol tidak boleh berubah tanpa alasan.
- [ ] **Langkah 6:** `npx vitest run lib/sound.test.ts` dan `npx playwright test e2e/admin-orders.spec.ts`. Hasil yang diharapkan: PASS.
- [ ] **Langkah 7:** commit `fix(pemilik): ingat suara pesanan setelah muat ulang dan jangan putus realtime saat suara diubah`.

### Tugas 3: Kartu pesanan lebih mudah dibaca dan diketuk

**Files:**
- Modify: `components/admin/order-card.tsx:196-199` (catatan item), `:221-228` (tombol tutup error)

**Interfaces:** tidak ada.

- [ ] **Langkah 1:**
  - catatan item jadi `text-sm`, tidak miring, tetap `bg-brown-100 text-brown-700`, dan `break-words` agar catatan panjang tidak meluap di kolom ±220 px;
  - tombol "Tutup pesan error" dari `size-8` jadi `size-11` (44 px).
- [ ] **Langkah 2:** cek di browser pada 360 px dan 768 px dengan catatan 120 karakter tanpa spasi: tidak ada overflow horizontal (`scrollWidth === innerWidth`).
- [ ] **Langkah 3:** `npm run lint && npm run typecheck`. Hasil yang diharapkan: lulus.
- [ ] **Langkah 4:** commit `fix(pemilik): catatan pesanan lebih terbaca dan tombol tutup error 44 px`.

### Tugas 4: Perbaikan dari temuan audit

**Files:** sesuai temuan Tugas 1 berlabel "diperbaiki".

**Interfaces:**
- Consumes: tabel temuan dari Tugas 1.

- [ ] **Langkah 1:** untuk tiap temuan "diperbaiki", buat perubahan terkecil. Temuan yang mengubah perilaku wajib punya tes: unit di `lib/` bila logikanya murni, selain itu E2E di `e2e/admin-orders.spec.ts`. Satu commit per temuan.
- [ ] **Langkah 2:** temuan yang menyentuh alur atau aturan tidak dikerjakan; labelnya "perlu keputusan". Kandidat yang sudah diketahui:
  - klaim "Saya sudah bayar" QRIS tidak berbunyi dan tidak disorot, padahal penjual sedang memasak;
  - tampilan "Semua" di HP tidak menampilkan status masak pada kartu.
- [ ] **Langkah 3:** `npm run lint && npm run typecheck && npm test && npm run build`. Hasil yang diharapkan: semua lulus.

### Tugas 5: Sinkron dokumen, PR, dan CI

**Files:**
- Modify: `docs/user-flows.md` §2 (langkah "Ketuk 'Aktifkan suara' sekali" jadi: diingat; setelah muat ulang cukup satu ketukan di layar)
- Modify: `docs/design-system.md` (bila banner suara jadi pola baru)

- [ ] **Langkah 1:** perbarui dokumen di atas.
- [ ] **Langkah 2:** pindai diff untuk `sb_secret_|eyJhbGci|service_role`. Hasil yang diharapkan: kosong.
- [ ] **Langkah 3:** push `feat/poles-dashboard-pemilik`, lalu buka PR ke `development` dengan body sesuai `.github/pull_request_template.md`, `Closes #77`, dan tabel temuan berlabel.
- [ ] **Langkah 4:** tunggu CI hijau pada HEAD, lalu laporkan. Merge hanya atas instruksi pengguna.
