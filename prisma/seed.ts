// prisma/seed.ts
import { PrismaClient, RestAreaType, MissionType, BadgeTier, RewardType, UserTier } from '@prisma/client'

const prisma = new PrismaClient()

function daysAgo(n: number) { return new Date(Date.now() - n * 86400000) }

async function main() {
  console.log('🌱 Seeding Travoy Pit Stop Passport...')

  // ── Clean all tables ──────────────────────────────────────────────────
  await prisma.pointsTransaction.deleteMany()
  await prisma.redemption.deleteMany()
  await prisma.userBadge.deleteMany()
  await prisma.userMission.deleteMany()
  await prisma.passportProgress.deleteMany()
  await prisma.checkin.deleteMany()
  await prisma.mission.deleteMany()
  await prisma.badge.deleteMany()
  await prisma.reward.deleteMany()
  await prisma.restArea.deleteMany()
  await prisma.user.deleteMany()

  // ── REST AREAS — Jakarta–Cikampek corridor ────────────────────────────
  await prisma.restArea.createMany({
    data: [
      {
        id: 'ra-01', name: 'Gerbang Tol Cawang', km: 0,
        direction: 'East', route: 'Jakarta-Cikampek',
        lat: -6.2441, lng: 106.8779,
        type: RestAreaType.TOLL_GATE,
        facilities: ['E-Toll', 'Petugas', 'GTO'],
        description: 'Gerbang masuk utama tol Jakarta arah timur',
      },
      {
        id: 'ra-02', name: 'Rest Area KM 19 Cikarang', km: 19,
        direction: 'East', route: 'Jakarta-Cikampek',
        lat: -6.2609, lng: 107.0412,
        type: RestAreaType.REST_AREA,
        facilities: ['SPBU', 'Musholla', 'Toilet', 'Minimarket', 'Food Court', 'ATM'],
        description: 'Rest area pertama arah Cikampek, cocok untuk istirahat singkat',
      },
      {
        id: 'ra-03', name: 'SPBU KM 34 Bekasi Timur', km: 34,
        direction: 'East', route: 'Jakarta-Cikampek',
        lat: -6.2750, lng: 107.1456,
        type: RestAreaType.SPBU,
        facilities: ['BBM', 'ATM BRI', 'Toilet', 'Minimarket'],
        description: 'SPBU lengkap di KM 34, tersedia Pertamax & Pertalite',
      },
      {
        id: 'ra-04', name: 'Rest Area KM 57 Karawang Barat', km: 57,
        direction: 'East', route: 'Jakarta-Cikampek',
        lat: -6.3012, lng: 107.3123,
        type: RestAreaType.REST_AREA,
        facilities: ['SPBU', 'Musholla', 'Toilet', 'McDonalds', 'KFC', 'Indomaret', 'ATM BCA', 'Bengkel', 'Kopi Kenangan'],
        description: 'Rest area terlengkap & terfavorit di jalur Jakarta–Cikampek',
      },
      {
        id: 'ra-05', name: 'Simpang Susun Karawang Timur', km: 66,
        direction: 'East', route: 'Jakarta-Cikampek',
        lat: -6.3456, lng: 107.3987,
        type: RestAreaType.INTERCHANGE,
        facilities: ['E-Toll', 'Rambu Arah'],
        description: 'Interchange menuju Karawang Kota & Purwakarta',
      },
      {
        id: 'ra-06', name: 'Rest Area KM 72 Karawang Timur', km: 72,
        direction: 'East', route: 'Jakarta-Cikampek',
        lat: -6.3891, lng: 107.4654,
        type: RestAreaType.REST_AREA,
        facilities: ['SPBU', 'Musholla', 'Toilet', 'Warteg', 'Minimarket', 'ATM'],
        description: 'Rest area sederhana KM 72, ideal untuk isi BBM',
      },
      {
        id: 'ra-07', name: 'Kopi Kenangan KM 57', km: 57,
        direction: 'East', route: 'Jakarta-Cikampek',
        lat: -6.3015, lng: 107.3135,
        type: RestAreaType.TENANT,
        facilities: ['Kopi', 'Snack', 'WiFi', 'Charging Station'],
        description: 'Outlet Kopi Kenangan di dalam Rest Area KM 57',
      },
      {
        id: 'ra-08', name: 'Gerbang Tol Cikampek Utama', km: 83,
        direction: 'East', route: 'Jakarta-Cikampek',
        lat: -6.4212, lng: 107.5431,
        type: RestAreaType.TOLL_GATE,
        facilities: ['E-Toll', 'Petugas', 'GTO'],
        description: 'Gerbang keluar / masuk Cikampek menuju Pantura',
      },
      {
        id: 'ra-09', name: 'Rest Area KM 88 Cikampek', km: 88,
        direction: 'East', route: 'Jakarta-Cikampek',
        lat: -6.4512, lng: 107.5912,
        type: RestAreaType.REST_AREA,
        facilities: ['SPBU', 'Musholla', 'Toilet', 'Food Court', 'ATM BNI', 'Bengkel'],
        description: 'Rest area terakhir sebelum persimpangan Cikampek–Cipali',
      },
      {
        id: 'ra-10', name: 'SPBU KM 50 Karawang Barat', km: 50,
        direction: 'East', route: 'Jakarta-Cikampek',
        lat: -6.2930, lng: 107.2540,
        type: RestAreaType.SPBU,
        facilities: ['BBM', 'Pertamax Turbo', 'Toilet', 'ATM'],
        description: 'SPBU premium sebelum Rest Area KM 57',
      },
      {
        id: 'ra-11', name: 'McDonalds KM 57', km: 57,
        direction: 'East', route: 'Jakarta-Cikampek',
        lat: -6.3010, lng: 107.3118,
        type: RestAreaType.TENANT,
        facilities: ['McFlurry', 'Drive Thru', 'WiFi', 'Charging'],
        description: 'Outlet McDonalds di Rest Area KM 57, buka 24 jam',
      },
      {
        id: 'ra-12', name: 'Gerbang Tol Cikarang Barat', km: 28,
        direction: 'East', route: 'Jakarta-Cikampek',
        lat: -6.2690, lng: 107.1080,
        type: RestAreaType.TOLL_GATE,
        facilities: ['E-Toll', 'Petugas'],
        description: 'Gerbang tol Cikarang Barat arah timur',
      },
    ]
  })

  // ── MISSIONS ──────────────────────────────────────────────────────────
  await prisma.mission.createMany({
    data: [
      { id: 'm-01', title: 'First Pit Stop!',      description: 'Lakukan check-in pertama kamu di rest area manapun',             type: MissionType.CHECKIN,          points: 100, isDaily: false },
      { id: 'm-02', title: 'Daily Explorer',        description: 'Check-in di minimal 2 rest area berbeda hari ini',               type: MissionType.CHECKIN,          points: 150, isDaily: true  },
      { id: 'm-03', title: 'Cek Tarif Tol',         description: 'Buka fitur cek tarif tol di aplikasi Travoy',                   type: MissionType.TOLL_CHECK,       points:  50, isDaily: true  },
      { id: 'm-04', title: 'CCTV Watcher',          description: 'Pantau kondisi lalu lintas via CCTV Travoy',                    type: MissionType.CCTV_VIEW,        points:  50, isDaily: true  },
      { id: 'm-05', title: 'QR Hunter KM 57',       description: 'Scan QR code di tenant Kopi Kenangan Rest Area KM 57',          type: MissionType.QR_SCAN,          points: 200, isDaily: false, restAreaId: 'ra-07' },
      { id: 'm-06', title: 'Promo Seeker',           description: 'Redeem promo diskon F&B di salah satu rest area',               type: MissionType.PROMO_REDEEM,     points: 150, isDaily: false },
      { id: 'm-07', title: 'Road Reporter',          description: 'Laporkan kondisi jalan / kemacetan yang kamu temui',            type: MissionType.REPORT_ROAD,      points: 100, isDaily: true  },
      { id: 'm-08', title: 'Stamp Collector',        description: 'Kumpulkan 5 stamp rest area di passport digital kamu',          type: MissionType.PASSPORT_COMPLETE,points: 300, isDaily: false },
      { id: 'm-09', title: 'Badge Hunter',           description: 'Unlock badge pertama kamu di Travoy Passport',                  type: MissionType.BADGE_UNLOCK,     points: 100, isDaily: false },
      { id: 'm-10', title: 'KM 57 Explorer',         description: 'Check-in di Rest Area KM 57 Karawang Barat',                    type: MissionType.CHECKIN,          points: 200, isDaily: false, restAreaId: 'ra-04' },
      { id: 'm-11', title: 'McD Breakfast Run',      description: 'Check-in di tenant McDonalds KM 57 sebelum jam 10 pagi',        type: MissionType.CHECKIN,          points: 175, isDaily: true,  restAreaId: 'ra-11' },
      { id: 'm-12', title: 'Full Route Challenge',   description: 'Check-in di setidaknya 4 rest area dalam satu perjalanan',      type: MissionType.PASSPORT_COMPLETE,points: 500, isDaily: false },
    ]
  })

  // ── BADGES ────────────────────────────────────────────────────────────
  await prisma.badge.createMany({
    data: [
      { id: 'b-01', name: 'First Pit Stop',       description: 'Check-in pertama kali di rest area. Perjalanan dimulai!',          tier: BadgeTier.COMMON,    iconName: 'MapPin',   condition: 'FIRST_CHECKIN'  },
      { id: 'b-02', name: 'Road Warrior',          description: 'Sudah check-in di 5 rest area berbeda. Sejati pejalan tol!',      tier: BadgeTier.COMMON,    iconName: 'Shield',   condition: 'CHECKIN_5'      },
      { id: 'b-03', name: 'Mission Master',        description: 'Selesaikan 10 misi. Disiplin tingkat tinggi!',                    tier: BadgeTier.RARE,      iconName: 'Target',   condition: 'MISSION_10'     },
      { id: 'b-04', name: 'Stamp Collector',       description: 'Kumpulkan 10 stamp di passport digital kamu.',                    tier: BadgeTier.RARE,      iconName: 'BookOpen', condition: 'STAMP_10'       },
      { id: 'b-05', name: 'KM 57 Regular',         description: 'Check-in 3 kali di Rest Area KM 57. Tempat favorit!',             tier: BadgeTier.EPIC,      iconName: 'Star',     condition: 'KM57_3'         },
      { id: 'b-06', name: 'Travoy Legend',         description: 'Raih 10.000 total points. Kamu legenda Travoy!',                  tier: BadgeTier.LEGENDARY, iconName: 'Crown',    condition: 'POINTS_10000'   },
      { id: 'b-07', name: 'Daily Grinder',         description: 'Selesaikan daily mission 7 hari berturut-turut.',                 tier: BadgeTier.EPIC,      iconName: 'Flame',    condition: 'DAILY_7'        },
      { id: 'b-08', name: 'Cikampek Conqueror',    description: 'Kunjungi semua rest area di rute Jakarta–Cikampek.',              tier: BadgeTier.LEGENDARY, iconName: 'Trophy',   condition: 'ROUTE_COMPLETE' },
      { id: 'b-09', name: 'Coffee Addict',         description: 'Check-in di Kopi Kenangan KM 57 sebanyak 3 kali.',               tier: BadgeTier.RARE,      iconName: 'Coffee',   condition: 'COFFEE_3'       },
      { id: 'b-10', name: 'Early Bird',            description: 'Check-in di rest area sebelum jam 7 pagi.',                       tier: BadgeTier.COMMON,    iconName: 'Sunrise',  condition: 'EARLY_BIRD'     },
    ]
  })

  // ── REWARDS ───────────────────────────────────────────────────────────
  await prisma.reward.createMany({
    data: [
      { id: 'rw-01', title: 'Diskon 20% McDonalds',      description: 'Kupon contoh demo: Diskon 20% semua menu McDonalds rest area. Catatan rekayasa: kode voucher dibuat otomatis saat redeem.',          type: RewardType.FB_DISCOUNT,    pointsCost:  200, value: '20%',        stock: 50  },
      { id: 'rw-02', title: 'Cashback Rp 10.000',        description: 'Kupon contoh demo: Cashback Rp 10.000 transaksi merchant rest area. Catatan rekayasa: masuk tabel redemptions dan Travoy Wrapped.',   type: RewardType.CASHBACK,       pointsCost:  300, value: 'Rp 10.000',  stock: 30  },
      { id: 'rw-03', title: 'Top-Up E-Money Rp 25.000',  description: 'Kupon contoh demo: Bonus top-up e-money kartu Mandiri, BCA, atau BNI. Catatan rekayasa: redeem mengurangi currentPoints.',         type: RewardType.EMONEY_TOPUP,   pointsCost:  500, value: 'Rp 25.000',  stock: 20  },
      { id: 'rw-04', title: 'Voucher Kopi Kenangan',      description: 'Kupon contoh demo: Satu gelas kopi gratis di Kopi Kenangan KM 57. Catatan rekayasa: cocok untuk showcase voucher tenant.',   type: RewardType.TENANT_VOUCHER, pointsCost:  150, value: '1 Cup Free', stock: 100 },
      { id: 'rw-05', title: 'Diskon 15% KFC',            description: 'Diskon 15% semua menu KFC di rest area tol',                type: RewardType.FB_DISCOUNT,    pointsCost:  200, value: '15%',        stock: 50  },
      { id: 'rw-06', title: 'Cashback Rp 25.000 SPBU',   description: 'Cashback Rp 25.000 untuk isi BBM di SPBU rest area',        type: RewardType.CASHBACK,       pointsCost:  500, value: 'Rp 25.000',  stock: 25  },
      { id: 'rw-07', title: 'Top-Up E-Money Rp 50.000',  description: 'Bonus top-up e-money premium semua kartu e-toll',           type: RewardType.EMONEY_TOPUP,   pointsCost: 1000, value: 'Rp 50.000',  stock: 10  },
      { id: 'rw-08', title: 'Voucher Indomaret Rp 20.000',description: 'Voucher belanja Indomaret senilai Rp 20.000',              type: RewardType.TENANT_VOUCHER, pointsCost:  350, value: 'Rp 20.000',  stock: 75  },
      { id: 'rw-09', title: 'Diskon 25% Burger King',    description: 'Diskon 25% untuk semua menu di Burger King rest area',      type: RewardType.FB_DISCOUNT,    pointsCost:  250, value: '25%',        stock: 40  },
      { id: 'rw-10', title: 'Cashback Rp 50.000',        description: 'Cashback Rp 50.000 untuk transaksi di atas Rp 100.000',     type: RewardType.CASHBACK,       pointsCost:  800, value: 'Rp 50.000',  stock: 15  },
    ]
  })

  // ── USERS: Gerard, Angelin, Tony ──────────────────────────────────────
  await prisma.user.createMany({
    data: [
      {
        id:            'user-gerard',
        name:          'Gerard',
        email:         'gerard@travoy.id',
        tier:          UserTier.TRAVELER,
        totalPoints:   1850,
        currentPoints: 1450,
        level:         10,
      },
      {
        id:            'user-angelin',
        name:          'Angelin',
        email:         'angelin@travoy.id',
        tier:          UserTier.NAVIGATOR,
        totalPoints:   4200,
        currentPoints: 2100,
        level:         22,
      },
      {
        id:            'user-tony',
        name:          'Tony',
        email:         'tony@travoy.id',
        tier:          UserTier.EXPLORER,
        totalPoints:   620,
        currentPoints: 620,
        level:         4,
      },
    ]
  })

  // ── CHECKINS ─────────────────────────────────────────────────────────
  // Gerard — active traveler, visited KM 57 twice, KM 19, KM 88
  await prisma.checkin.createMany({
    data: [
      { userId: 'user-gerard', restAreaId: 'ra-01', lat: -6.2441, lng: 106.8779, pointsEarned: 50, createdAt: daysAgo(14) },
      { userId: 'user-gerard', restAreaId: 'ra-02', lat: -6.2609, lng: 107.0412, pointsEarned: 50, createdAt: daysAgo(12) },
      { userId: 'user-gerard', restAreaId: 'ra-04', lat: -6.3012, lng: 107.3123, pointsEarned: 50, createdAt: daysAgo(10) },
      { userId: 'user-gerard', restAreaId: 'ra-07', lat: -6.3015, lng: 107.3135, pointsEarned: 50, createdAt: daysAgo(10) },
      { userId: 'user-gerard', restAreaId: 'ra-09', lat: -6.4512, lng: 107.5912, pointsEarned: 50, createdAt: daysAgo(5)  },
      { userId: 'user-gerard', restAreaId: 'ra-04', lat: -6.3012, lng: 107.3123, pointsEarned: 50, createdAt: daysAgo(2)  },

      // Angelin — high-level navigator, 7 check-ins across route
      { userId: 'user-angelin', restAreaId: 'ra-01', lat: -6.2441, lng: 106.8779, pointsEarned: 50, createdAt: daysAgo(30) },
      { userId: 'user-angelin', restAreaId: 'ra-02', lat: -6.2609, lng: 107.0412, pointsEarned: 50, createdAt: daysAgo(28) },
      { userId: 'user-angelin', restAreaId: 'ra-03', lat: -6.2750, lng: 107.1456, pointsEarned: 50, createdAt: daysAgo(25) },
      { userId: 'user-angelin', restAreaId: 'ra-04', lat: -6.3012, lng: 107.3123, pointsEarned: 50, createdAt: daysAgo(20) },
      { userId: 'user-angelin', restAreaId: 'ra-06', lat: -6.3891, lng: 107.4654, pointsEarned: 50, createdAt: daysAgo(15) },
      { userId: 'user-angelin', restAreaId: 'ra-08', lat: -6.4212, lng: 107.5431, pointsEarned: 50, createdAt: daysAgo(10) },
      { userId: 'user-angelin', restAreaId: 'ra-09', lat: -6.4512, lng: 107.5912, pointsEarned: 50, createdAt: daysAgo(7)  },
      { userId: 'user-angelin', restAreaId: 'ra-04', lat: -6.3012, lng: 107.3123, pointsEarned: 50, createdAt: daysAgo(3)  },

      // Tony — newcomer, only 2 check-ins
      { userId: 'user-tony', restAreaId: 'ra-04', lat: -6.3012, lng: 107.3123, pointsEarned: 50, createdAt: daysAgo(7) },
      { userId: 'user-tony', restAreaId: 'ra-02', lat: -6.2609, lng: 107.0412, pointsEarned: 50, createdAt: daysAgo(3) },
    ]
  })

  // ── USER MISSIONS ─────────────────────────────────────────────────────
  await prisma.userMission.createMany({
    data: [
      // Gerard
      { userId: 'user-gerard', missionId: 'm-01', status: 'COMPLETED', completedAt: daysAgo(14) },
      { userId: 'user-gerard', missionId: 'm-10', status: 'COMPLETED', completedAt: daysAgo(10) },
      { userId: 'user-gerard', missionId: 'm-05', status: 'COMPLETED', completedAt: daysAgo(10) },
      { userId: 'user-gerard', missionId: 'm-09', status: 'COMPLETED', completedAt: daysAgo(10) },
      { userId: 'user-gerard', missionId: 'm-03', status: 'IN_PROGRESS' },
      { userId: 'user-gerard', missionId: 'm-04', status: 'IN_PROGRESS' },
      { userId: 'user-gerard', missionId: 'm-07', status: 'IN_PROGRESS' },

      // Angelin
      { userId: 'user-angelin', missionId: 'm-01', status: 'COMPLETED', completedAt: daysAgo(30) },
      { userId: 'user-angelin', missionId: 'm-02', status: 'COMPLETED', completedAt: daysAgo(28) },
      { userId: 'user-angelin', missionId: 'm-03', status: 'COMPLETED', completedAt: daysAgo(25) },
      { userId: 'user-angelin', missionId: 'm-04', status: 'COMPLETED', completedAt: daysAgo(20) },
      { userId: 'user-angelin', missionId: 'm-05', status: 'COMPLETED', completedAt: daysAgo(15) },
      { userId: 'user-angelin', missionId: 'm-06', status: 'COMPLETED', completedAt: daysAgo(12) },
      { userId: 'user-angelin', missionId: 'm-07', status: 'COMPLETED', completedAt: daysAgo(10) },
      { userId: 'user-angelin', missionId: 'm-08', status: 'COMPLETED', completedAt: daysAgo(7)  },
      { userId: 'user-angelin', missionId: 'm-09', status: 'COMPLETED', completedAt: daysAgo(30) },
      { userId: 'user-angelin', missionId: 'm-10', status: 'COMPLETED', completedAt: daysAgo(20) },
      { userId: 'user-angelin', missionId: 'm-11', status: 'IN_PROGRESS' },
      { userId: 'user-angelin', missionId: 'm-12', status: 'IN_PROGRESS' },

      // Tony
      { userId: 'user-tony', missionId: 'm-01', status: 'COMPLETED', completedAt: daysAgo(7) },
      { userId: 'user-tony', missionId: 'm-03', status: 'IN_PROGRESS' },
    ]
  })

  // ── USER BADGES ───────────────────────────────────────────────────────
  await prisma.userBadge.createMany({
    data: [
      // Gerard — 3 badges
      { userId: 'user-gerard', badgeId: 'b-01', unlockedAt: daysAgo(14) },
      { userId: 'user-gerard', badgeId: 'b-09', unlockedAt: daysAgo(10) },
      { userId: 'user-gerard', badgeId: 'b-10', unlockedAt: daysAgo(5)  },

      // Angelin — 6 badges (high level)
      { userId: 'user-angelin', badgeId: 'b-01', unlockedAt: daysAgo(30) },
      { userId: 'user-angelin', badgeId: 'b-02', unlockedAt: daysAgo(20) },
      { userId: 'user-angelin', badgeId: 'b-03', unlockedAt: daysAgo(10) },
      { userId: 'user-angelin', badgeId: 'b-04', unlockedAt: daysAgo(7)  },
      { userId: 'user-angelin', badgeId: 'b-07', unlockedAt: daysAgo(5)  },
      { userId: 'user-angelin', badgeId: 'b-09', unlockedAt: daysAgo(3)  },

      // Tony — 1 badge (newcomer)
      { userId: 'user-tony', badgeId: 'b-01', unlockedAt: daysAgo(7) },
    ]
  })

  // ── PASSPORT PROGRESS ─────────────────────────────────────────────────
  await prisma.passportProgress.createMany({
    data: [
      // Gerard — 4 stamps
      { userId: 'user-gerard', restAreaId: 'ra-02', stamped: true, stampedAt: daysAgo(12) },
      { userId: 'user-gerard', restAreaId: 'ra-04', stamped: true, stampedAt: daysAgo(10) },
      { userId: 'user-gerard', restAreaId: 'ra-06', stamped: false },
      { userId: 'user-gerard', restAreaId: 'ra-09', stamped: true, stampedAt: daysAgo(5)  },

      // Angelin — 5 stamps (all main rest areas)
      { userId: 'user-angelin', restAreaId: 'ra-02', stamped: true, stampedAt: daysAgo(28) },
      { userId: 'user-angelin', restAreaId: 'ra-04', stamped: true, stampedAt: daysAgo(20) },
      { userId: 'user-angelin', restAreaId: 'ra-06', stamped: true, stampedAt: daysAgo(15) },
      { userId: 'user-angelin', restAreaId: 'ra-09', stamped: true, stampedAt: daysAgo(7)  },

      // Tony — 1 stamp
      { userId: 'user-tony', restAreaId: 'ra-04', stamped: true, stampedAt: daysAgo(7) },
    ]
  })

  // ── POINTS TRANSACTIONS ───────────────────────────────────────────────
  await prisma.pointsTransaction.createMany({
    data: [
      // Gerard
      { userId: 'user-gerard', amount:   50, type: 'EARN',  description: 'Check-in Gerbang Tol Cawang',       createdAt: daysAgo(14) },
      { userId: 'user-gerard', amount:  100, type: 'EARN',  description: 'Mission: First Pit Stop!',           createdAt: daysAgo(14) },
      { userId: 'user-gerard', amount:   50, type: 'EARN',  description: 'Check-in Rest Area KM 19',           createdAt: daysAgo(12) },
      { userId: 'user-gerard', amount:   50, type: 'EARN',  description: 'Check-in Rest Area KM 57',           createdAt: daysAgo(10) },
      { userId: 'user-gerard', amount:  200, type: 'EARN',  description: 'Mission: KM 57 Explorer',            createdAt: daysAgo(10) },
      { userId: 'user-gerard', amount:  200, type: 'EARN',  description: 'Mission: QR Hunter KM 57',           createdAt: daysAgo(10) },
      { userId: 'user-gerard', amount:  100, type: 'EARN',  description: 'Mission: Badge Hunter',              createdAt: daysAgo(10) },
      { userId: 'user-gerard', amount:   50, type: 'EARN',  description: 'Check-in Rest Area KM 88',           createdAt: daysAgo(5)  },
      { userId: 'user-gerard', amount:   50, type: 'EARN',  description: 'Check-in Rest Area KM 57 (ke-2)',    createdAt: daysAgo(2)  },
      { userId: 'user-gerard', amount: -150, type: 'SPEND', description: 'Redeem: Voucher Kopi Kenangan',      createdAt: daysAgo(1)  },

      // Angelin
      { userId: 'user-angelin', amount:  50, type: 'EARN',  description: 'Check-in Gerbang Tol Cawang',        createdAt: daysAgo(30) },
      { userId: 'user-angelin', amount: 100, type: 'EARN',  description: 'Mission: First Pit Stop!',            createdAt: daysAgo(30) },
      { userId: 'user-angelin', amount:  50, type: 'EARN',  description: 'Check-in Rest Area KM 19',            createdAt: daysAgo(28) },
      { userId: 'user-angelin', amount: 150, type: 'EARN',  description: 'Mission: Daily Explorer',             createdAt: daysAgo(28) },
      { userId: 'user-angelin', amount:  50, type: 'EARN',  description: 'Check-in SPBU KM 34',                 createdAt: daysAgo(25) },
      { userId: 'user-angelin', amount:  50, type: 'EARN',  description: 'Check-in Rest Area KM 57',            createdAt: daysAgo(20) },
      { userId: 'user-angelin', amount: 200, type: 'EARN',  description: 'Mission: KM 57 Explorer',             createdAt: daysAgo(20) },
      { userId: 'user-angelin', amount: 300, type: 'EARN',  description: 'Mission: Stamp Collector',            createdAt: daysAgo(7)  },
      { userId: 'user-angelin', amount: -200, type: 'SPEND', description: 'Redeem: Diskon 20% McDonalds',       createdAt: daysAgo(5)  },
      { userId: 'user-angelin', amount: -350, type: 'SPEND', description: 'Redeem: Voucher Indomaret Rp 20.000',createdAt: daysAgo(2)  },

      // Tony
      { userId: 'user-tony', amount:  50, type: 'EARN', description: 'Check-in Rest Area KM 57', createdAt: daysAgo(7) },
      { userId: 'user-tony', amount: 100, type: 'EARN', description: 'Mission: First Pit Stop!',  createdAt: daysAgo(7) },
      { userId: 'user-tony', amount:  50, type: 'EARN', description: 'Check-in Rest Area KM 19',  createdAt: daysAgo(3) },
    ]
  })

  // ── REDEMPTIONS ───────────────────────────────────────────────────────
  await prisma.redemption.createMany({
    data: [
      { userId: 'user-gerard',  rewardId: 'rw-04', code: 'TRV-KOPI-GRD1',  status: 'ACTIVE' },
      { userId: 'user-angelin', rewardId: 'rw-01', code: 'TRV-MCD-ANG1',   status: 'USED'   },
      { userId: 'user-angelin', rewardId: 'rw-08', code: 'TRV-INDO-ANG2',  status: 'ACTIVE' },
    ]
  })

  console.log('\n✅ Seed selesai!')
  console.log('   👤 Users      : Gerard · Angelin · Tony')
  console.log('   🗺️  Rest Areas : 12 lokasi rute Jakarta–Cikampek')
  console.log('   🎯 Missions   : 12 misi (daily + journey)')
  console.log('   🏅 Badges     : 10 badge (Common → Legendary)')
  console.log('   🎁 Rewards    : 10 reward (F&B, Cashback, E-Money, Voucher)')
  console.log('\n   Demo user ID  : user-gerard')
  console.log('   Buka          : http://localhost:3000')
}

main()
  .catch(e => { console.error('❌ Seed error:', e); process.exit(1) })
  .finally(() => prisma.$disconnect())
