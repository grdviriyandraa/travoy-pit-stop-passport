# 🗄️ Tutorial Setup Supabase untuk Travoy Pit Stop Passport

---

## LANGKAH 1 — Buat Akun & Project Supabase

### 1.1 Daftar / Login Supabase
1. Buka browser, pergi ke: **https://supabase.com**
2. Klik **"Start your project"** (tombol hijau di tengah)
3. Login dengan **GitHub** (disarankan) atau buat akun email baru

### 1.2 Buat Project Baru
1. Setelah login, klik tombol **"New project"**
2. Pilih **organization** kamu (biasanya nama akun kamu)
3. Isi form berikut:

| Field | Isi |
|-------|-----|
| **Name** | `travoy-pit-stop-passport` |
| **Database Password** | Buat password kuat, **SIMPAN baik-baik!** Contoh: `TravoyJasaMarga2024!` |
| **Region** | Pilih **Southeast Asia (Singapore)** — paling dekat Indonesia |
| **Pricing Plan** | **Free** (cukup untuk demo) |

4. Klik **"Create new project"**
5. ⏳ Tunggu ±2 menit sampai project selesai dibuat (ada loading bar)

---

## LANGKAH 2 — Ambil Credentials dari Supabase

Setelah project selesai dibuat, ambil 3 informasi penting:

### 2.1 Project URL & Anon Key
1. Di dashboard Supabase, klik **"Project Settings"** (ikon gear ⚙️ di sidebar kiri bawah)
2. Klik tab **"API"**
3. Catat dua nilai ini:

```
Project URL:
https://xxxxxxxxxxxxxxxxxxxx.supabase.co
                ↑
         ini adalah PROJECT_REF kamu

anon / public (key panjang):
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxx...
```

### 2.2 Database Connection String
1. Masih di **"Project Settings"**, klik tab **"Database"**
2. Scroll ke bawah ke bagian **"Connection string"**
3. Pilih tab **"URI"**
4. Pastikan **"Display connection pooler"** di-UNCHECK
5. Copy connection string yang terlihat seperti:

```
postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxxxxxxxxxxxxxx.supabase.co:5432/postgres
```

6. Ganti `[YOUR-PASSWORD]` dengan password yang kamu buat di Langkah 1.2

---

## LANGKAH 3 — Buat File .env.local

1. Buka folder project kamu di File Explorer:
   ```
   C:\Users\LENOVO\Downloads\travoy-pit-stop-passport\
   ```

2. Buat file baru bernama **`.env.local`** (perhatikan ada titik di depan!)
   - Klik kanan di dalam folder → New → Text Document
   - Rename jadi `.env.local` (hapus `.txt` di belakang, konfirmasi jika ada warning)

3. Buka `.env.local` dengan Notepad atau VS Code, lalu isi:

```env
# Ganti dengan nilai dari Supabase kamu
DATABASE_URL="postgresql://postgres:TravoyJasaMarga2024!@db.xxxxxxxxxxxxxxxxxxxx.supabase.co:5432/postgres"
DIRECT_URL="postgresql://postgres:TravoyJasaMarga2024!@db.xxxxxxxxxxxxxxxxxxxx.supabase.co:5432/postgres"

NEXT_PUBLIC_SUPABASE_URL="https://xxxxxxxxxxxxxxxxxxxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxx..."

NEXT_PUBLIC_DEMO_USER_ID="user-demo-1"
```

**Contoh nyata (setelah diisi):**
```env
DATABASE_URL="postgresql://postgres:TravoyJasaMarga2024!@db.abcdefghijklmnop.supabase.co:5432/postgres"
DIRECT_URL="postgresql://postgres:TravoyJasaMarga2024!@db.abcdefghijklmnop.supabase.co:5432/postgres"

NEXT_PUBLIC_SUPABASE_URL="https://abcdefghijklmnop.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoyMDE1NTc2MDAwfQ.xxxxx"

NEXT_PUBLIC_DEMO_USER_ID="user-demo-1"
```

---

## LANGKAH 4 — Install & Setup Database

Buka **Command Prompt** (CMD) di folder project:

```
Cara cepat: di File Explorer, klik address bar di atas,
ketik "cmd", tekan Enter → CMD langsung terbuka di folder itu
```

Jalankan perintah berikut **satu per satu**:

### 4.1 Install dependencies
```cmd
npm install
```
⏳ Tunggu sampai selesai (±2-5 menit pertama kali)

### 4.2 Generate Prisma Client
```cmd
npm run db:generate
```
Output yang benar:
```
✔ Generated Prisma Client (v5.x.x) to ./node_modules/@prisma/client
```

### 4.3 Push Schema ke Supabase
```cmd
npm run db:push
```
Output yang benar:
```
🚀  Your database is now in sync with your Prisma schema.
```
> ⚠️ Jika error "Can't reach database server" → cek lagi DATABASE_URL di .env.local

### 4.4 Seed Data Dummy
```cmd
npm run db:seed
```
Output yang benar:
```
🌱 Seeding database...
✅ Seed completed!
  - 10 rest areas
  - 10 missions
  - 8 badges
  - 8 rewards
  - 3 demo users
```

### 4.5 Jalankan Aplikasi
```cmd
npm run dev
```
Output yang benar:
```
▲ Next.js 14.0.4
- Local:        http://localhost:3000
- Environments: .env.local
✓ Ready in 2.1s
```

Buka browser → **http://localhost:3000** 🎉

---

## LANGKAH 5 — Verifikasi Data di Supabase

Untuk memastikan seed berhasil:

1. Buka **https://supabase.com** → masuk ke project kamu
2. Klik **"Table Editor"** di sidebar kiri
3. Kamu akan melihat tabel-tabel ini sudah ada datanya:

| Tabel | Jumlah Record |
|-------|---------------|
| `users` | 3 |
| `rest_areas` | 10 |
| `missions` | 10 |
| `badges` | 8 |
| `rewards` | 8 |
| `checkins` | 5 |
| `passport_progress` | 5 |
| `user_badges` | 4 |
| `user_missions` | 5 |
| `points_transactions` | 5 |

---

## ❌ Troubleshooting Error Umum

### Error: `@radix-ui/react-badge` not found
**Sudah diperbaiki di package.json terbaru.**
Pastikan kamu pakai `package.json` dari ZIP yang baru, bukan yang lama.

---

### Error: `Can't reach database server at db.xxx.supabase.co:5432`
**Penyebab:** DATABASE_URL salah atau password salah

**Solusi:**
1. Buka Supabase → Settings → Database
2. Scroll ke "Connection string" → URI
3. Copy ulang, pastikan password sudah diganti dengan benar
4. Cek tidak ada spasi tersembunyi di `.env.local`

---

### Error: `Environment variable not found: DATABASE_URL`
**Penyebab:** File `.env.local` tidak ditemukan / nama salah

**Solusi:**
- Pastikan nama file persis `.env.local` (bukan `.env.local.txt`)
- Pastikan file ada di **root folder** project (sejajar dengan `package.json`)
- Di Windows, pastikan "Show file extensions" diaktifkan di File Explorer

Cara cek di CMD:
```cmd
dir .env*
```
Harus muncul: `.env.local` dan `.env.example`

---

### Error: `P3009` atau migration error saat `db:push`
**Solusi:** Reset database dulu dari Supabase
1. Supabase Dashboard → Settings → Database
2. Scroll paling bawah → **"Reset database"**
3. Jalankan lagi `npm run db:push` lalu `npm run db:seed`

---

### Error: `ENOENT: ts-node not found` saat `db:seed`
**Solusi:**
```cmd
npm install -g ts-node
npm run db:seed
```
Atau pakai:
```cmd
npx ts-node --compiler-options "{\"module\":\"CommonJS\"}" prisma/seed.ts
```

---

### Error: `Module not found: leaflet` di browser
**Normal!** Leaflet butuh dynamic import. Sudah dihandle di `MapView.tsx`.
Pastikan jalankan `npm run dev` bukan `npm run build` dulu.

---

### Port 3000 sudah dipakai
```cmd
npm run dev -- --port 3001
```
Lalu buka http://localhost:3001

---

## 📋 Checklist Setup

- [ ] Akun Supabase dibuat
- [ ] Project baru dibuat (region: Singapore)
- [ ] Password database dicatat
- [ ] Project URL dicatat
- [ ] Anon key dicatat
- [ ] Database connection string dicatat
- [ ] File `.env.local` dibuat dengan isi yang benar
- [ ] `npm install` berhasil (no errors)
- [ ] `npm run db:generate` berhasil
- [ ] `npm run db:push` berhasil
- [ ] `npm run db:seed` berhasil (lihat ✅ Seed completed!)
- [ ] `npm run dev` jalan di http://localhost:3000
- [ ] Dashboard terbuka dengan peta Jakarta-Cikampek ✅

---

## 🌐 Deploy ke Vercel (Opsional)

Setelah berhasil di local, bisa deploy gratis ke Vercel:

1. Push code ke GitHub
2. Buka **https://vercel.com** → Import project dari GitHub
3. Di bagian **Environment Variables**, tambahkan semua isi `.env.local`
4. Klik **Deploy**
5. Otomatis live di `https://nama-project.vercel.app`

---

*Jika masih ada error setelah coba semua solusi di atas, screenshot pesan error-nya dan tanya kembali!*
