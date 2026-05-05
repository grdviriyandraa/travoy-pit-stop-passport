import { prisma } from '@/lib/prisma'

type BadgeTierName = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY'
type RewardTypeName = 'FB_DISCOUNT' | 'CASHBACK' | 'EMONEY_TOPUP' | 'TENANT_VOUCHER'
type MissionTypeName = 'CHECKIN' | 'TOLL_CHECK' | 'CCTV_VIEW' | 'QR_SCAN' | 'PROMO_REDEEM' | 'REPORT_ROAD' | 'PASSPORT_COMPLETE' | 'BADGE_UNLOCK'

const DEMO_REST_AREAS = [
  { id:'ra-01', name:'Gerbang Tol Cawang', km:0, direction:'East', route:'Jakarta-Cikampek', lat:-6.2441, lng:106.8779, type:'TOLL_GATE', facilities:['E-Toll','Petugas','GTO'], description:'Gerbang masuk utama tol Jakarta arah timur' },
  { id:'ra-02', name:'Rest Area KM 19 Cikarang', km:19, direction:'East', route:'Jakarta-Cikampek', lat:-6.2609, lng:107.0412, type:'REST_AREA', facilities:['SPBU','Musholla','Toilet','Minimarket','Food Court','ATM'], description:'Rest area pertama arah Cikampek' },
  { id:'ra-12', name:'Gerbang Tol Cikarang Barat', km:28, direction:'East', route:'Jakarta-Cikampek', lat:-6.2690, lng:107.1080, type:'TOLL_GATE', facilities:['E-Toll','Petugas'], description:'Gerbang tol Cikarang Barat arah timur' },
  { id:'ra-03', name:'SPBU KM 34 Bekasi Timur', km:34, direction:'East', route:'Jakarta-Cikampek', lat:-6.2750, lng:107.1456, type:'SPBU', facilities:['BBM','ATM BRI','Toilet','Minimarket'], description:'SPBU lengkap di KM 34' },
  { id:'ra-10', name:'SPBU KM 50 Karawang Barat', km:50, direction:'East', route:'Jakarta-Cikampek', lat:-6.2930, lng:107.2540, type:'SPBU', facilities:['BBM','Pertamax Turbo','Toilet','ATM'], description:'SPBU premium sebelum Rest Area KM 57' },
  { id:'ra-04', name:'Rest Area KM 57 Karawang Barat', km:57, direction:'East', route:'Jakarta-Cikampek', lat:-6.3012, lng:107.3123, type:'REST_AREA', facilities:['SPBU','Musholla','Toilet','McDonalds','KFC','Indomaret','ATM BCA','Bengkel','Kopi Kenangan'], description:'Rest area terlengkap dan terfavorit di rute ini' },
  { id:'ra-07', name:'Kopi Kenangan KM 57', km:57, direction:'East', route:'Jakarta-Cikampek', lat:-6.3015, lng:107.3135, type:'TENANT', facilities:['Kopi','Snack','WiFi','Charging Station'], description:'Outlet Kopi Kenangan di dalam Rest Area KM 57' },
  { id:'ra-11', name:'McDonalds KM 57', km:57, direction:'East', route:'Jakarta-Cikampek', lat:-6.3010, lng:107.3118, type:'TENANT', facilities:['McFlurry','Drive Thru','WiFi','Charging'], description:'Outlet McDonalds di Rest Area KM 57' },
  { id:'ra-05', name:'Simpang Susun Karawang Timur', km:66, direction:'East', route:'Jakarta-Cikampek', lat:-6.3456, lng:107.3987, type:'INTERCHANGE', facilities:['E-Toll','Rambu Arah'], description:'Interchange menuju Karawang Kota dan Purwakarta' },
  { id:'ra-06', name:'Rest Area KM 72 Karawang Timur', km:72, direction:'East', route:'Jakarta-Cikampek', lat:-6.3891, lng:107.4654, type:'REST_AREA', facilities:['SPBU','Musholla','Toilet','Warteg','Minimarket','ATM'], description:'Rest area sederhana KM 72' },
  { id:'ra-08', name:'Gerbang Tol Cikampek Utama', km:83, direction:'East', route:'Jakarta-Cikampek', lat:-6.4212, lng:107.5431, type:'TOLL_GATE', facilities:['E-Toll','Petugas','GTO'], description:'Gerbang keluar/masuk Cikampek' },
  { id:'ra-09', name:'Rest Area KM 88 Cikampek', km:88, direction:'East', route:'Jakarta-Cikampek', lat:-6.4512, lng:107.5912, type:'REST_AREA', facilities:['SPBU','Musholla','Toilet','Food Court','ATM BNI','Bengkel'], description:'Rest area terakhir sebelum persimpangan Cikampek-Cipali' },
] as const

const BADGE_CATALOG: Array<{ id: string; name: string; description: string; tier: BadgeTierName; iconName: string; condition: string }> = [
  { id:'b-01', name:'First Pit Stop', description:'Check-in pertama kali. Badge otomatis masuk ke tab Badge.', tier:'COMMON', iconName:'MapPin', condition:'FIRST_CHECKIN' },
  { id:'b-02', name:'Road Warrior', description:'Lakukan 5 check-in di pit stop mana pun.', tier:'RARE', iconName:'Shield', condition:'CHECKIN_5' },
  { id:'b-03', name:'Mission Master', description:'Selesaikan 5 misi demo.', tier:'RARE', iconName:'Target', condition:'MISSION_5' },
  { id:'b-04', name:'Stamp Collector', description:'Kumpulkan 3 stamp rest area di passport digital.', tier:'RARE', iconName:'BookOpen', condition:'STAMP_3' },
  { id:'b-05', name:'KM 57 Regular', description:'Check-in 3 kali di Rest Area KM 57.', tier:'EPIC', iconName:'Star', condition:'KM57_3' },
  { id:'b-06', name:'Travoy Legend', description:'Raih 10.000 total points.', tier:'LEGENDARY', iconName:'Crown', condition:'POINTS_10000' },
  { id:'b-07', name:'Reward Hunter', description:'Redeem reward pertama dari Reward Store.', tier:'COMMON', iconName:'Gift', condition:'FIRST_REDEEM' },
  { id:'b-08', name:'Cikampek Conqueror', description:'Kunjungi semua rest area di rute Jakarta-Cikampek.', tier:'LEGENDARY', iconName:'Trophy', condition:'ROUTE_COMPLETE' },
  { id:'b-09', name:'Coffee Addict', description:'Check-in di Kopi Kenangan KM 57 sebanyak 3 kali.', tier:'RARE', iconName:'Coffee', condition:'COFFEE_3' },
  { id:'b-10', name:'Early Bird', description:'Check-in sebelum jam 7 pagi.', tier:'COMMON', iconName:'Sunrise', condition:'EARLY_BIRD' },
]

const MISSION_CATALOG: Array<{ id: string; title: string; description: string; type: MissionTypeName; points: number; isDaily: boolean; restAreaId?: string }> = [
  { id:'m-01', title:'First Pit Stop!', description:'Lakukan check-in pertama kamu di titik mana pun.', type:'CHECKIN', points:100, isDaily:false },
  { id:'m-02', title:'Daily Explorer', description:'Check-in minimal 2 kali hari ini.', type:'CHECKIN', points:150, isDaily:true },
  { id:'m-03', title:'Cek Tarif Tol', description:'Buka fitur cek tarif tol di aplikasi Travoy.', type:'TOLL_CHECK', points:50, isDaily:true },
  { id:'m-04', title:'CCTV Watcher', description:'Pantau kondisi lalu lintas via CCTV Travoy.', type:'CCTV_VIEW', points:50, isDaily:true },
  { id:'m-05', title:'QR Hunter KM 57', description:'Scan QR code di tenant Kopi Kenangan Rest Area KM 57.', type:'QR_SCAN', points:200, isDaily:false, restAreaId:'ra-07' },
  { id:'m-06', title:'Promo Seeker', description:'Redeem satu kupon dari Reward Store.', type:'PROMO_REDEEM', points:150, isDaily:false },
  { id:'m-08', title:'Stamp Collector', description:'Kumpulkan 3 stamp rest area di passport digital.', type:'PASSPORT_COMPLETE', points:300, isDaily:false },
  { id:'m-09', title:'Badge Hunter', description:'Unlock badge pertama kamu.', type:'BADGE_UNLOCK', points:100, isDaily:false },
  { id:'m-10', title:'KM 57 Explorer', description:'Check-in di Rest Area KM 57 Karawang Barat.', type:'CHECKIN', points:200, isDaily:false, restAreaId:'ra-04' },
  { id:'m-12', title:'Full Route Challenge', description:'Check-in di setidaknya 4 titik berbeda dalam satu perjalanan.', type:'PASSPORT_COMPLETE', points:500, isDaily:false },
]

const REWARD_CATALOG: Array<{ id: string; title: string; description: string; type: RewardTypeName; pointsCost: number; value: string; stock: number }> = [
  { id:'rw-01', title:'Kupon Diskon 20% McDonalds', description:'Contoh kupon demo: Diskon 20% menu McDonalds rest area. Catatan rekayasa: kode voucher dibuat otomatis dan bisa dipakai untuk simulasi kasir.', type:'FB_DISCOUNT', pointsCost:200, value:'20%', stock:50 },
  { id:'rw-02', title:'Kupon Cashback Rp10.000 Rest Area', description:'Contoh kupon demo: Cashback transaksi tenant rest area minimal Rp50.000. Catatan rekayasa: status ACTIVE berubah jika nanti ditandai USED.', type:'CASHBACK', pointsCost:300, value:'Rp10.000', stock:40 },
  { id:'rw-03', title:'Kupon Top-Up E-Money Rp25.000', description:'Contoh kupon demo: Bonus top-up e-money untuk kartu tol. Catatan rekayasa: reward mengurangi currentPoints dan masuk Travoy Wrapped.', type:'EMONEY_TOPUP', pointsCost:500, value:'Rp25.000', stock:25 },
  { id:'rw-04', title:'Kupon Kopi Kenangan Gratis', description:'Contoh kupon demo: Satu cup kopi gratis di Kopi Kenangan KM 57. Catatan rekayasa: redemption tersimpan di tabel redemptions.', type:'TENANT_VOUCHER', pointsCost:150, value:'1 Cup', stock:100 },
  { id:'rw-05', title:'Kupon Diskon 15% KFC', description:'Contoh kupon demo: Diskon 15% semua menu KFC rest area.', type:'FB_DISCOUNT', pointsCost:200, value:'15%', stock:50 },
  { id:'rw-06', title:'Kupon Cashback Rp25.000 SPBU', description:'Contoh kupon demo: Cashback isi BBM di SPBU rest area.', type:'CASHBACK', pointsCost:500, value:'Rp25.000', stock:25 },
]

export function calculateLevel(totalPoints: number) {
  return Math.floor(Math.max(0, totalPoints) / 200) + 1
}

export function calculateTier(level: number) {
  if (level >= 30) return 'LEGEND'
  if (level >= 15) return 'NAVIGATOR'
  if (level >= 5) return 'TRAVELER'
  return 'EXPLORER'
}

let catalogReadyPromise: Promise<void> | null = null

export async function ensureDemoCatalog() {
  // In dev mode the API can be called many times. Previously this function upserted
  // every rest area, badge, mission, and reward on every request, which made check-in
  // feel very slow on Supabase. Cache it per server process so catalog sync only runs
  // once after the dev server starts. Run `npm run db:seed` when you want to reset data.
  if (catalogReadyPromise) return catalogReadyPromise

  catalogReadyPromise = (async () => {
    await prisma.user.upsert({
      where: { id: 'user-gerard' },
      update: {},
      create: { id: 'user-gerard', name: 'Gerard', email: 'gerard@travoy.id', tier: 'EXPLORER', totalPoints: 0, currentPoints: 0, level: 1 },
    })

    await Promise.all(DEMO_REST_AREAS.map(ra => prisma.restArea.upsert({
      where: { id: ra.id },
      update: { name: ra.name, km: ra.km, direction: ra.direction, route: ra.route, lat: ra.lat, lng: ra.lng, type: ra.type as any, facilities: [...ra.facilities], description: ra.description, isActive: true },
      create: { ...ra, type: ra.type as any, facilities: [...ra.facilities] },
    })))

    await Promise.all(BADGE_CATALOG.map(badge => {
      const { id, ...data } = badge
      return prisma.badge.upsert({ where: { id }, update: { ...data, isActive: true }, create: { id, ...data, isActive: true } })
    }))

    await Promise.all(MISSION_CATALOG.map(mission => {
      const { id, ...data } = mission
      return prisma.mission.upsert({ where: { id }, update: { ...data, type: mission.type as any, isActive: true }, create: { id, ...data, type: mission.type as any, isActive: true } })
    }))

    await Promise.all(REWARD_CATALOG.map(reward => {
      const { id, ...data } = reward
      return prisma.reward.upsert({ where: { id }, update: { ...data, type: reward.type as any, isActive: true }, create: { id, ...data, type: reward.type as any, isActive: true } })
    }))
  })().catch(err => {
    catalogReadyPromise = null
    throw err
  })

  return catalogReadyPromise
}

async function awardPoints(userId: string, amount: number, description: string) {
  if (amount <= 0) return
  await prisma.pointsTransaction.create({ data: { userId, amount, type: 'EARN', description } })
}

async function completeMission(userId: string, missionId: string, completedMissions: string[]) {
  const mission = await prisma.mission.findUnique({ where: { id: missionId } })
  if (!mission || !mission.isActive) return
  const existing = await prisma.userMission.findUnique({ where: { userId_missionId: { userId, missionId } } })
  if (existing?.status === 'COMPLETED' || existing?.status === 'CLAIMED') return

  if (existing) {
    await prisma.userMission.update({ where: { userId_missionId: { userId, missionId } }, data: { status: 'COMPLETED', completedAt: new Date() } })
  } else {
    await prisma.userMission.create({ data: { userId, missionId, status: 'COMPLETED', completedAt: new Date() } })
  }
  await awardPoints(userId, mission.points, `Mission selesai: ${mission.title}`)
  completedMissions.push(mission.title)
}

async function unlockBadge(userId: string, condition: string, unlockedBadges: string[]) {
  const badge = await prisma.badge.findFirst({ where: { condition, isActive: true } })
  if (!badge) return
  const existing = await prisma.userBadge.findUnique({ where: { userId_badgeId: { userId, badgeId: badge.id } } })
  if (existing) return
  await prisma.userBadge.create({ data: { userId, badgeId: badge.id } })
  unlockedBadges.push(badge.name)
}

export async function syncUserProgress(userId: string) {
  const [earned, net] = await Promise.all([
    prisma.pointsTransaction.aggregate({ where: { userId, type: 'EARN' }, _sum: { amount: true } }),
    prisma.pointsTransaction.aggregate({ where: { userId }, _sum: { amount: true } }),
  ])
  const totalPoints = earned._sum.amount ?? 0
  const currentPoints = Math.max(0, net._sum.amount ?? 0)
  const level = calculateLevel(totalPoints)
  const tier = calculateTier(level) as any
  return prisma.user.update({ where: { id: userId }, data: { totalPoints, currentPoints, level, tier } })
}

export async function evaluateGameLogic(userId: string) {
  await ensureDemoCatalog()
  const unlockedBadges: string[] = []
  const completedMissions: string[] = []

  const [checkins, restAreaStamps, redemptions, missionsDone] = await Promise.all([
    prisma.checkin.findMany({ where: { userId }, include: { restArea: true }, orderBy: { createdAt: 'asc' } }),
    prisma.passportProgress.findMany({ where: { userId, stamped: true }, include: { restArea: true } }),
    prisma.redemption.findMany({ where: { userId } }),
    prisma.userMission.count({ where: { userId, status: { in: ['COMPLETED', 'CLAIMED'] } } }),
  ])

  const uniqueCheckinIds = new Set(checkins.map(c => c.restAreaId))
  const todayStart = new Date(); todayStart.setHours(0,0,0,0)
  const todayCheckins = checkins.filter(c => c.createdAt >= todayStart)
  const km57Count = checkins.filter(c => c.restAreaId === 'ra-04').length
  const coffeeCount = checkins.filter(c => c.restAreaId === 'ra-07').length
  const earlyBird = checkins.some(c => c.createdAt.getHours() < 7)
  const allActiveRestAreas = await prisma.restArea.count({ where: { isActive: true, type: 'REST_AREA' } })
  const stampedRestAreaCount = restAreaStamps.filter(pp => pp.restArea?.type === 'REST_AREA').length

  if (checkins.length >= 1) await completeMission(userId, 'm-01', completedMissions)
  if (todayCheckins.length >= 2) await completeMission(userId, 'm-02', completedMissions)
  if (checkins.some(c => c.restAreaId === 'ra-04')) await completeMission(userId, 'm-10', completedMissions)
  if (redemptions.length >= 1) await completeMission(userId, 'm-06', completedMissions)
  if (stampedRestAreaCount >= 3) await completeMission(userId, 'm-08', completedMissions)
  if (uniqueCheckinIds.size >= 4) await completeMission(userId, 'm-12', completedMissions)

  if (checkins.length >= 1) await unlockBadge(userId, 'FIRST_CHECKIN', unlockedBadges)
  if (checkins.length >= 5) await unlockBadge(userId, 'CHECKIN_5', unlockedBadges)
  if (stampedRestAreaCount >= 3) await unlockBadge(userId, 'STAMP_3', unlockedBadges)
  if (km57Count >= 3) await unlockBadge(userId, 'KM57_3', unlockedBadges)
  if (coffeeCount >= 3) await unlockBadge(userId, 'COFFEE_3', unlockedBadges)
  if (earlyBird) await unlockBadge(userId, 'EARLY_BIRD', unlockedBadges)
  if (redemptions.length >= 1) await unlockBadge(userId, 'FIRST_REDEEM', unlockedBadges)
  if (allActiveRestAreas > 0 && stampedRestAreaCount >= allActiveRestAreas) await unlockBadge(userId, 'ROUTE_COMPLETE', unlockedBadges)

  const badgeCountAfter = await prisma.userBadge.count({ where: { userId } })
  if (badgeCountAfter >= 1) await completeMission(userId, 'm-09', completedMissions)
  if (missionsDone >= 5 || completedMissions.length + missionsDone >= 5) await unlockBadge(userId, 'MISSION_5', unlockedBadges)

  const user = await syncUserProgress(userId)
  if (user.totalPoints >= 10000) await unlockBadge(userId, 'POINTS_10000', unlockedBadges)

  return { unlockedBadges, completedMissions, user }
}

async function completeMissionsFast(userId: string, missionIds: string[], completedMissions: string[]) {
  const uniqueIds = [...new Set(missionIds)]
  if (uniqueIds.length === 0) return

  const [missions, existing] = await Promise.all([
    prisma.mission.findMany({ where: { id: { in: uniqueIds }, isActive: true } }),
    prisma.userMission.findMany({ where: { userId, missionId: { in: uniqueIds } } }),
  ])

  const existingByMission = new Map(existing.map(m => [m.missionId, m]))
  const toComplete = missions.filter(m => {
    const old = existingByMission.get(m.id)
    return !old || (old.status !== 'COMPLETED' && old.status !== 'CLAIMED')
  })

  await Promise.all(toComplete.map(async mission => {
    await prisma.userMission.upsert({
      where: { userId_missionId: { userId, missionId: mission.id } },
      create: { userId, missionId: mission.id, status: 'COMPLETED', completedAt: new Date() },
      update: { status: 'COMPLETED', completedAt: new Date() },
    })
    await awardPoints(userId, mission.points, `Mission selesai: ${mission.title}`)
    completedMissions.push(mission.title)
  }))
}

async function unlockBadgesFast(userId: string, conditions: string[], unlockedBadges: string[]) {
  const uniqueConditions = [...new Set(conditions)]
  if (uniqueConditions.length === 0) return

  const badges = await prisma.badge.findMany({ where: { condition: { in: uniqueConditions }, isActive: true } })
  if (badges.length === 0) return

  const existing = await prisma.userBadge.findMany({ where: { userId, badgeId: { in: badges.map(b => b.id) } } })
  const existingIds = new Set(existing.map(b => b.badgeId))
  const toUnlock = badges.filter(b => !existingIds.has(b.id))

  await Promise.all(toUnlock.map(async badge => {
    await prisma.userBadge.create({ data: { userId, badgeId: badge.id } })
    unlockedBadges.push(badge.name)
  }))
}

export async function evaluateGameLogicFast(userId: string) {
  await ensureDemoCatalog()
  const unlockedBadges: string[] = []
  const completedMissions: string[] = []

  const todayStart = new Date(); todayStart.setHours(0,0,0,0)

  const [
    checkinCount,
    todayCheckinCount,
    km57Count,
    coffeeCount,
    earlyBirdCount,
    uniqueCheckins,
    stampedRestAreaCount,
    redemptionsCount,
    missionsDone,
    allActiveRestAreas,
  ] = await Promise.all([
    prisma.checkin.count({ where: { userId } }),
    prisma.checkin.count({ where: { userId, createdAt: { gte: todayStart } } }),
    prisma.checkin.count({ where: { userId, restAreaId: 'ra-04' } }),
    prisma.checkin.count({ where: { userId, restAreaId: 'ra-07' } }),
    prisma.checkin.count({ where: { userId, createdAt: { lt: new Date(new Date().setHours(7,0,0,0)) } } }),
    prisma.checkin.findMany({ where: { userId }, select: { restAreaId: true }, distinct: ['restAreaId'] }),
    prisma.passportProgress.count({ where: { userId, stamped: true, restArea: { type: 'REST_AREA' } } }),
    prisma.redemption.count({ where: { userId } }),
    prisma.userMission.count({ where: { userId, status: { in: ['COMPLETED', 'CLAIMED'] } } }),
    prisma.restArea.count({ where: { isActive: true, type: 'REST_AREA' } }),
  ])

  const missionIds: string[] = []
  const badgeConditions: string[] = []

  if (checkinCount >= 1) missionIds.push('m-01')
  if (todayCheckinCount >= 2) missionIds.push('m-02')
  if (km57Count >= 1) missionIds.push('m-10')
  if (redemptionsCount >= 1) missionIds.push('m-06')
  if (stampedRestAreaCount >= 3) missionIds.push('m-08')
  if (uniqueCheckins.length >= 4) missionIds.push('m-12')

  if (checkinCount >= 1) badgeConditions.push('FIRST_CHECKIN')
  if (checkinCount >= 5) badgeConditions.push('CHECKIN_5')
  if (stampedRestAreaCount >= 3) badgeConditions.push('STAMP_3')
  if (km57Count >= 3) badgeConditions.push('KM57_3')
  if (coffeeCount >= 3) badgeConditions.push('COFFEE_3')
  if (earlyBirdCount > 0) badgeConditions.push('EARLY_BIRD')
  if (redemptionsCount >= 1) badgeConditions.push('FIRST_REDEEM')
  if (allActiveRestAreas > 0 && stampedRestAreaCount >= allActiveRestAreas) badgeConditions.push('ROUTE_COMPLETE')

  await Promise.all([
    completeMissionsFast(userId, missionIds, completedMissions),
    unlockBadgesFast(userId, badgeConditions, unlockedBadges),
  ])

  const badgeCountAfter = await prisma.userBadge.count({ where: { userId } })
  if (badgeCountAfter >= 1) await completeMissionsFast(userId, ['m-09'], completedMissions)
  if (missionsDone + completedMissions.length >= 5) await unlockBadgesFast(userId, ['MISSION_5'], unlockedBadges)

  const user = await syncUserProgress(userId)
  if (user.totalPoints >= 10000) await unlockBadgesFast(userId, ['POINTS_10000'], unlockedBadges)

  return { unlockedBadges, completedMissions, user }
}

export async function stampPassportForCheckin(userId: string, restAreaId: string) {
  const restArea = await prisma.restArea.findUnique({ where: { id: restAreaId } })
  if (!restArea) return null
  if (restArea.type !== 'REST_AREA') return null
  return prisma.passportProgress.upsert({
    where: { userId_restAreaId: { userId, restAreaId } },
    create: { userId, restAreaId, stamped: true, stampedAt: new Date() },
    update: { stamped: true, stampedAt: new Date() },
  })
}

export async function getOrCreateRestArea(restAreaId: string) {
  await ensureDemoCatalog()
  return prisma.restArea.findUnique({ where: { id: restAreaId } })
}
