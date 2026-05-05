# 🗄️ Setup Database — Panduan Lengkap Step-by-Step

Panduan ini mencakup **2 opsi**: pakai Supabase (cloud, gratis) atau local PostgreSQL.

---

## OPSI A — Supabase (Rekomendasi, Gratis)

### Step 1 — Buat Project Supabase
1. Buka **https://supabase.com** → Login / Daftar
2. Klik **"New project"**
3. Isi:
   - **Name**: `travoy-pit-stop`
   - **Database Password**: buat password kuat, catat di tempat aman!
   - **Region**: `Southeast Asia (Singapore)` ← paling dekat Indonesia
4. Klik **"Create new project"** → tunggu ±2 menit

### Step 2 — Ambil Credentials
Setelah project ready:

**A. Project URL + Anon Key:**
- Klik **Settings** (gear icon) → **API**
- Copy **Project URL** dan **anon / public key**

**B. Database Connection String:**
- Klik **Settings** → **Database**
- Scroll ke **"Connection string"** → pilih **URI**
- UNCHECK "Display connection pooler"
- Copy string-nya (ganti `[YOUR-PASSWORD]`)

### Step 3 — Buat file `.env.local`

Buat file `.env.local` di root folder project:

```env
DATABASE_URL="postgresql://postgres:PASSWORD@db.PROJECTREF.supabase.co:5432/postgres"
DIRECT_URL="postgresql://postgres:PASSWORD@db.PROJECTREF.supabase.co:5432/postgres"
NEXT_PUBLIC_SUPABASE_URL="https://PROJECTREF.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGci..."
NEXT_PUBLIC_DEMO_USER_ID="user-demo-1"
```

### Step 4 — Setup & Jalankan

```cmd
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Buka → **http://localhost:3000** ✅

---

## OPSI B — PostgreSQL Lokal (Tanpa Internet)

### Step 1 — Install PostgreSQL
1. Download dari **https://www.postgresql.org/download/windows/**
2. Install dengan pengaturan default
3. Ingat password untuk user `postgres`

### Step 2 — Buat database

Buka **pgAdmin** (terinstall otomatis) atau SQL Shell:

```sql
CREATE DATABASE travoy_passport;
```

### Step 3 — Buat file `.env.local`

```env
DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/travoy_passport"
DIRECT_URL="postgresql://postgres:PASSWORD@localhost:5432/travoy_passport"
NEXT_PUBLIC_SUPABASE_URL="http://localhost:3000"
NEXT_PUBLIC_SUPABASE_ANON_KEY="local-dev-key"
NEXT_PUBLIC_DEMO_USER_ID="user-demo-1"
```

### Step 4 — Setup & Jalankan

```cmd
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

---

## ❌ Troubleshooting

### npm error `@radix-ui/react-badge` not found
→ **Sudah diperbaiki** di package.json v3. Gunakan ZIP terbaru.

### `Can't reach database server`
→ Cek DATABASE_URL, pastikan password sudah diganti.

### `Environment variable not found: DATABASE_URL`
→ Pastikan file bernama `.env.local` (bukan `.env.local.txt`).
Cek di CMD: `dir .env*`

### `ts-node not found` saat seed
```cmd
npm install -g ts-node
npm run db:seed
```

### Port 3000 sudah dipakai
```cmd
npm run dev -- --port 3001
```

---

## 📋 Checklist

- [ ] Project Supabase / PostgreSQL lokal siap
- [ ] `.env.local` dibuat dan diisi
- [ ] `npm install` ✅
- [ ] `npm run db:generate` ✅
- [ ] `npm run db:push` ✅  
- [ ] `npm run db:seed` ✅ (lihat "Seed completed!")
- [ ] `npm run dev` ✅
- [ ] Buka http://localhost:3000 → Dashboard terbuka 🎉
