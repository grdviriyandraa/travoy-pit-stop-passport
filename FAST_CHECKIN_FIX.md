# Fast Check-in Fix

Versi ini mempercepat check-in dengan perubahan berikut:

1. `/api/checkin` tidak lagi menjalankan full catalog seed/upsert setiap kali tombol check-in diklik.
2. User demo otomatis dibuat bila belum ada, sehingga error `User not found` tidak muncul lagi.
3. Rest area demo otomatis dibuat bila belum ada.
4. Check-in hanya melakukan transaksi inti: `checkins`, `points_transactions`, update poin/XP/level/tier user, dan stamp passport jika tipe titik adalah REST_AREA.
5. Badge dan mission tetap dievaluasi, tetapi hanya subset ringan yang relevan dengan check-in.
6. Prisma query logging dimatikan agar terminal tidak berat di dev mode.
7. `schema.prisma` sudah memakai `directUrl = env("DIRECT_URL")` agar `db push` lebih stabil dengan Supabase.

## Jalankan

```bat
cd C:\Users\LENOVO\Downloads\travoygptv5
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Kalau database demo masih kacau:

```bat
npx prisma db push --force-reset
npm run db:seed
npm run dev
```

Pastikan `.env` punya `DATABASE_URL` dan `DIRECT_URL`.
