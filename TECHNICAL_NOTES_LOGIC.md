# Catatan Teknis Update Logic Travoy Passport

Update ini membuat alur data demo lebih konsisten dan mengurangi error ketika Supabase/PostgreSQL masih kosong.

## Database yang dipakai

Tidak perlu tabel baru. Logic memakai tabel yang sudah ada di Prisma schema:

- `users`: points, level, tier.
- `rest_areas`: titik rute tol, rest area, SPBU, tenant, interchange.
- `checkins`: riwayat check-in.
- `passport_progress`: stamp passport khusus untuk tipe `REST_AREA`.
- `badges` dan `user_badges`: katalog badge dan badge yang sudah didapat user.
- `missions` dan `user_missions`: katalog misi dan progress user.
- `rewards` dan `redemptions`: kupon/reward dan voucher yang sudah diredeem.
- `points_transactions`: sumber kebenaran untuk poin, XP, level, dan Travoy Wrapped.

## Logic yang ditambahkan

File utama: `src/lib/game-logic.ts`

Logic ini otomatis melakukan:

1. Seed/runtime catalog fallback kalau database kosong:
   - rute Jakarta-Cikampek,
   - katalog badge,
   - katalog mission,
   - katalog reward kupon contoh.
2. Check-in:
   - membuat row di `checkins`,
   - menambah `points_transactions` +50,
   - membuat stamp di `passport_progress` kalau titiknya `REST_AREA`,
   - mengevaluasi mission,
   - mengevaluasi badge,
   - sinkronisasi `users.totalPoints`, `users.currentPoints`, `users.level`, dan `users.tier`.
3. Mission manual:
   - saat klaim mission, points masuk ke transaction,
   - dashboard otomatis refresh.
4. Reward/kupon:
   - redeem mengurangi current points lewat transaksi `SPEND`,
   - membuat voucher code di `redemptions`,
   - mengurangi stock reward,
   - masuk ke Travoy Wrapped.
5. Badge:
   - badge masuk ke `user_badges`,
   - tab Badge Collection baca dari database,
   - Admin Demo Panel bisa tambah badge catalog.
6. Travoy Wrapped:
   - membaca check-in, badge, mission, stamp passport, redemption, dan point transaction.

## Admin Demo Panel

Endpoint `POST /api/admin` sekarang mendukung:

- `{ resource: 'badge', ... }` untuk tambah badge catalog.
- `{ resource: 'reward', ... }` untuk tambah reward/kupon.
- `{ resource: 'mission', ... }` untuk tambah mission.
- `{ resource: 'sync_user', userId }` untuk sinkronisasi ulang XP/level/badge/mission.

Di halaman admin juga ada tombol demo cepat:

- `+ Badge Demo`
- `+ Kupon Demo`

## Cara menjalankan supaya minim error

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Kalau database sudah pernah diisi dan ingin reset demo total:

```bash
npx prisma db push --force-reset
npm run db:seed
npm run dev
```

Kalau hanya UI/logic terasa cache lama:

```bash
rm -rf .next
npm run dev
```

## Hal yang sebaiknya kamu isi agar makin bagus

1. `DATABASE_URL` Supabase PostgreSQL yang benar di `.env`.
2. Pastikan tabel terbuat lewat `npx prisma db push`.
3. Jalankan `npm run db:seed` supaya data awal rapi.
4. Untuk produksi, ubah `NEXT_PUBLIC_DEMO_USER_ID` sesuai user login asli, bukan demo.
5. Jika nanti admin perlu form lengkap, bisa lanjutkan dari endpoint `POST /api/admin` yang sudah siap.

## Performance update

Versi light ini mengurangi lag check-in dengan beberapa perubahan:

- `ensureDemoCatalog()` sekarang dicache per proses server, sehingga tidak upsert semua rest area, badge, mission, dan reward pada setiap request.
- `/api/checkin` memakai transaction singkat untuk check-in, points transaction, dan passport stamp.
- Evaluasi badge/mission memakai aggregate count dan batch write, bukan membaca seluruh history check-in lalu menjalankan banyak query berurutan.
- `/api/dashboard` tidak lagi menjalankan evaluasi mission/badge berat setiap refresh. Evaluasi utama dilakukan saat user melakukan aksi seperti check-in/redeem.
- Modal check-in mengurangi animasi GPS buatan dan punya timeout 12 detik agar UI tidak terlihat freeze terlalu lama.

Untuk demo yang lebih cepat, jalankan ulang dev server setelah update ZIP:

```bash
rm -rf .next
npx prisma generate
npm run dev
```

Kalau request pertama tetap sedikit lama, itu biasanya cold connection Supabase/Prisma. Request berikutnya harus lebih cepat.
