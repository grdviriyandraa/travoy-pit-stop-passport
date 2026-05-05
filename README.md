# 🛣️ Travoy Pit Stop Passport

> Gamification experience untuk perjalanan tol Indonesia.  
> **#UdahSampaiMana?** — Kumpulkan pit stop, buka badge, tukarkan reward.

![Travoy Pit Stop Passport](https://via.placeholder.com/1200x600/0e2cba/ffc840?text=Travoy+Pit+Stop+Passport)

## ✨ Fitur Utama

- 🗺️ **Interactive Toll Map** — Peta rute Jakarta–Cikampek dengan marker rest area, gerbang tol, SPBU, tenant, dan simpang susun
- 📍 **GPS Check-In Simulation** — Simulasi check-in berbasis lokasi dengan visual feedback
- 🎯 **Mission System** — Daily missions dan journey tasks dengan sistem poin
- 📘 **Digital Passport** — Stamp collection tiap rest area yang dikunjungi
- 🏅 **Badge System** — Tier Common → Rare → Epic → Legendary
- 🎁 **Reward Redemption** — Diskon F&B, cashback, top-up e-money, voucher tenant
- 🌟 **Travoy Wrapped** — Recap perjalanan dengan slide animasi dan share card #UdahSampaiMana
- ⚙️ **Admin Demo Panel** — Kelola semua entitas data

## 🛠️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Animation | Framer Motion |
| Database | Supabase PostgreSQL |
| ORM | Prisma |
| Maps | Leaflet + OpenStreetMap |
| Charts | Recharts |
| Icons | Lucide React |

## 🚀 Instalasi & Setup

### 1. Clone & Install

```bash
git clone <repo-url>
cd travoy-pit-stop-passport
npm install
```

### 2. Setup Supabase

1. Buat project baru di [supabase.com](https://supabase.com)
2. Pergi ke **Settings → Database** untuk mendapat connection string
3. Copy `.env.example` ke `.env.local`:

```bash
cp .env.example .env.local
```

4. Isi `.env.local`:

```env
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
DIRECT_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
NEXT_PUBLIC_SUPABASE_URL="https://[PROJECT-REF].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
NEXT_PUBLIC_DEMO_USER_ID="user-demo-1"
```

### 3. Setup Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema ke database
npm run db:push

# Seed data dummy
npm run db:seed
```

### 4. Jalankan Development Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) — akan otomatis redirect ke `/dashboard`.

## 📂 Struktur Proyek

```
src/
├── app/
│   ├── api/
│   │   ├── checkin/          # POST check-in, GET history
│   │   ├── missions/         # GET missions, POST complete
│   │   ├── badges/           # GET badges + user status
│   │   ├── rewards/          # GET rewards, POST redeem
│   │   ├── passport/         # GET stamp progress
│   │   ├── points/           # GET transactions
│   │   ├── dashboard/        # GET all dashboard data
│   │   ├── wrapped/          # GET recap data
│   │   └── admin/            # GET admin resources
│   ├── dashboard/            # 🏠 Main dashboard (map + sidebar + panel)
│   ├── passport/             # 📘 Digital passport page
│   ├── wrapped/              # 🌟 Travoy Wrapped slides
│   └── admin/                # ⚙️ Admin demo panel
├── components/
│   ├── map/                  # MapView, CheckinModal
│   ├── dashboard/            # TopBar, RightPanel, PointsPopup
│   ├── sidebar/              # Sidebar
│   └── ui/                   # shadcn components
├── lib/
│   ├── prisma.ts             # Prisma singleton
│   └── utils.ts              # Helpers, constants
├── hooks/
│   └── use-toast.ts          # Toast hook
└── types/
    └── index.ts              # TypeScript types
prisma/
├── schema.prisma             # Database schema
└── seed.ts                   # Seed data
```

## 🎮 Demo Flow

1. **Buka Dashboard** → lihat peta rute Jakarta–Cikampek
2. **Klik marker 🏪 Rest Area KM 57** → buka modal detail
3. **Klik "Check-In Sekarang!"** → simulasi GPS locating
4. **Dapat +50 pts** → stamp otomatis ditambahkan ke passport
5. **Mission "KM 57 Explorer" selesai** → +200 pts bonus
6. **Badge "First Pit Stop" unlock** → notifikasi muncul
7. **Buka panel Rewards** → redeem Voucher Kopi Kenangan (150 pts)
8. **Buka Travoy Wrapped** → lihat recap, share #UdahSampaiMana

## 🗄️ Database Schema

| Tabel | Deskripsi |
|-------|-----------|
| `users` | Data user dengan tier, points, level |
| `rest_areas` | Semua titik di rute tol |
| `checkins` | Riwayat check-in user |
| `missions` | Definisi misi (daily + journey) |
| `user_missions` | Progress misi tiap user |
| `badges` | Definisi badge (Common→Legendary) |
| `user_badges` | Badge yang sudah di-unlock |
| `rewards` | Katalog reward yang bisa di-redeem |
| `redemptions` | Riwayat penukaran reward |
| `points_transactions` | Log semua transaksi poin |
| `passport_progress` | Status stamp per rest area per user |

## 🎨 Color Palette

| Token | Hex | Penggunaan |
|-------|-----|------------|
| Primary | `#0e2cba` | Sidebar, header, button, accent |
| Secondary | `#ffc840` | Points, CTA, highlight |
| Background | `#f9fafb` | Main background |
| Dark Navy | `#091d80` | Text headings |

## 🔑 API Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/dashboard` | Semua data dashboard |
| POST | `/api/checkin` | Lakukan check-in |
| GET | `/api/checkin` | Riwayat check-in |
| GET | `/api/missions` | Daftar misi + status |
| POST | `/api/missions` | Complete mission |
| GET | `/api/badges` | Badges + unlock status |
| GET | `/api/rewards` | Katalog reward |
| POST | `/api/rewards` | Redeem reward |
| GET | `/api/passport` | Stamp progress |
| GET | `/api/points` | Transaksi poin |
| GET | `/api/wrapped` | Recap data |
| GET | `/api/admin` | Admin resources |

## 📱 Layout Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│  [Logo] [Rute]    [Stats Summary Bar]    [Points] [User]    │  ← TopBar (60px)
├──────────────┬──────────────────────────┬───────────────────┤
│              │                          │  🎯 Missions      │
│   Sidebar    │    Interactive Map       │  ─────────────    │
│   ─────────  │    (Leaflet/OSM)         │  📘 Passport      │
│   User card  │                          │  ─────────────    │
│   Nav menu   │    Markers:              │  🎁 Rewards       │
│   Stats      │    🏪 Rest Area          │                   │
│   Activity   │    🚧 Toll Gate          │   (320px)         │
│              │    ⛽ SPBU              │                   │
│   (240px)    │    ☕ Tenant            │                   │
│              │    🔀 Interchange        │                   │
└──────────────┴──────────────────────────┴───────────────────┘
```

## 🤝 Kontribusi

Proyek ini adalah demo produk untuk fitur retention Travoy by Jasa Marga.

---

**Built with ❤️ for Travoy × Jasa Marga**  
*Perjalanan tol jadi lebih seru, rewarding, dan worth to repeat.*
