// src/app/api/checkin/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { DEMO_USER_ID, POINTS_CONFIG } from '@/lib/utils'
import type { RestAreaType, UserTier } from '@prisma/client'

const DEMO_REST_AREAS: Record<string, {
  id: string
  name: string
  km: number
  direction: string
  route: string
  lat: number
  lng: number
  type: RestAreaType
  facilities: string[]
  description: string
}> = {
  'ra-01': { id:'ra-01', name:'Gerbang Tol Cawang', km:0, direction:'East', route:'Jakarta-Cikampek', lat:-6.2441, lng:106.8779, type:'TOLL_GATE', facilities:['E-Toll','Petugas','GTO'], description:'Gerbang masuk utama tol Jakarta arah timur' },
  'ra-02': { id:'ra-02', name:'Rest Area KM 19 Cikarang', km:19, direction:'East', route:'Jakarta-Cikampek', lat:-6.2609, lng:107.0412, type:'REST_AREA', facilities:['SPBU','Musholla','Toilet','Minimarket','Food Court','ATM'], description:'Rest area pertama arah Cikampek' },
  'ra-12': { id:'ra-12', name:'Gerbang Tol Cikarang Barat', km:28, direction:'East', route:'Jakarta-Cikampek', lat:-6.2690, lng:107.1080, type:'TOLL_GATE', facilities:['E-Toll','Petugas'], description:'Gerbang tol Cikarang Barat arah timur' },
  'ra-03': { id:'ra-03', name:'SPBU KM 34 Bekasi Timur', km:34, direction:'East', route:'Jakarta-Cikampek', lat:-6.2750, lng:107.1456, type:'SPBU', facilities:['BBM','ATM BRI','Toilet','Minimarket'], description:'SPBU lengkap di KM 34' },
  'ra-10': { id:'ra-10', name:'SPBU KM 50 Karawang Barat', km:50, direction:'East', route:'Jakarta-Cikampek', lat:-6.2930, lng:107.2540, type:'SPBU', facilities:['BBM','Pertamax Turbo','Toilet','ATM'], description:'SPBU premium sebelum Rest Area KM 57' },
  'ra-04': { id:'ra-04', name:'Rest Area KM 57 Karawang Barat', km:57, direction:'East', route:'Jakarta-Cikampek', lat:-6.3012, lng:107.3123, type:'REST_AREA', facilities:['SPBU','Musholla','Toilet','McDonalds','KFC','Indomaret','ATM BCA','Bengkel','Kopi Kenangan'], description:'Rest area terlengkap dan terfavorit di rute ini' },
  'ra-07': { id:'ra-07', name:'Kopi Kenangan KM 57', km:57, direction:'East', route:'Jakarta-Cikampek', lat:-6.3015, lng:107.3135, type:'TENANT', facilities:['Kopi','Snack','WiFi','Charging Station'], description:'Outlet Kopi Kenangan di dalam Rest Area KM 57' },
  'ra-11': { id:'ra-11', name:'McDonalds KM 57', km:57, direction:'East', route:'Jakarta-Cikampek', lat:-6.3010, lng:107.3118, type:'TENANT', facilities:['McFlurry','Drive Thru','WiFi','Charging'], description:'Outlet McDonalds di Rest Area KM 57' },
  'ra-05': { id:'ra-05', name:'Simpang Susun Karawang Timur', km:66, direction:'East', route:'Jakarta-Cikampek', lat:-6.3456, lng:107.3987, type:'INTERCHANGE', facilities:['E-Toll','Rambu Arah'], description:'Interchange menuju Karawang Kota dan Purwakarta' },
  'ra-06': { id:'ra-06', name:'Rest Area KM 72 Karawang Timur', km:72, direction:'East', route:'Jakarta-Cikampek', lat:-6.3891, lng:107.4654, type:'REST_AREA', facilities:['SPBU','Musholla','Toilet','Warteg','Minimarket','ATM'], description:'Rest area sederhana KM 72' },
  'ra-08': { id:'ra-08', name:'Gerbang Tol Cikampek Utama', km:83, direction:'East', route:'Jakarta-Cikampek', lat:-6.4212, lng:107.5431, type:'TOLL_GATE', facilities:['E-Toll','Petugas','GTO'], description:'Gerbang keluar/masuk Cikampek' },
  'ra-09': { id:'ra-09', name:'Rest Area KM 88 Cikampek', km:88, direction:'East', route:'Jakarta-Cikampek', lat:-6.4512, lng:107.5912, type:'REST_AREA', facilities:['SPBU','Musholla','Toilet','Food Court','ATM BNI','Bengkel'], description:'Rest area terakhir sebelum persimpangan Cikampek-Cipali' },
}

const BADGES: Record<string, { id: string; name: string; description: string; tier: 'COMMON'|'RARE'|'EPIC'|'LEGENDARY'; iconName: string; condition: string }> = {
  FIRST_CHECKIN: { id:'b-01', name:'First Pit Stop', description:'Check-in pertama kali. Badge otomatis masuk ke tab Badge.', tier:'COMMON', iconName:'MapPin', condition:'FIRST_CHECKIN' },
  CHECKIN_5: { id:'b-02', name:'Road Warrior', description:'Lakukan 5 check-in di pit stop mana pun.', tier:'RARE', iconName:'Shield', condition:'CHECKIN_5' },
  STAMP_3: { id:'b-04', name:'Stamp Collector', description:'Kumpulkan 3 stamp rest area di passport digital.', tier:'RARE', iconName:'BookOpen', condition:'STAMP_3' },
  KM57_3: { id:'b-05', name:'KM 57 Regular', description:'Check-in 3 kali di Rest Area KM 57.', tier:'EPIC', iconName:'Star', condition:'KM57_3' },
  EARLY_BIRD: { id:'b-10', name:'Early Bird', description:'Check-in sebelum jam 7 pagi.', tier:'COMMON', iconName:'Sunrise', condition:'EARLY_BIRD' },
}

const MISSIONS: Record<string, { id: string; title: string; description: string; type: 'CHECKIN'|'PASSPORT_COMPLETE'|'BADGE_UNLOCK'; points: number; isDaily: boolean; restAreaId?: string }> = {
  'm-01': { id:'m-01', title:'First Pit Stop!', description:'Lakukan check-in pertama kamu di titik mana pun.', type:'CHECKIN', points:100, isDaily:false },
  'm-02': { id:'m-02', title:'Daily Explorer', description:'Check-in minimal 2 kali hari ini.', type:'CHECKIN', points:150, isDaily:true },
  'm-08': { id:'m-08', title:'Stamp Collector', description:'Kumpulkan 3 stamp rest area di passport digital.', type:'PASSPORT_COMPLETE', points:300, isDaily:false },
  'm-09': { id:'m-09', title:'Badge Hunter', description:'Unlock badge pertama kamu.', type:'BADGE_UNLOCK', points:100, isDaily:false },
  'm-10': { id:'m-10', title:'KM 57 Explorer', description:'Check-in di Rest Area KM 57 Karawang Barat.', type:'CHECKIN', points:200, isDaily:false, restAreaId:'ra-04' },
}

function computeLevel(totalPoints: number) {
  return Math.max(1, Math.floor(totalPoints / 200) + 1)
}

function computeTier(totalPoints: number): UserTier {
  if (totalPoints >= 10000) return 'LEGEND'
  if (totalPoints >= 4000) return 'NAVIGATOR'
  if (totalPoints >= 1000) return 'TRAVELER'
  return 'EXPLORER'
}

async function ensureDemoUser(tx: any, userId: string) {
  const cleanName = userId === 'user-gerard' ? 'Gerard' : userId.replace(/^user-/, '').replace(/-/g, ' ')
  return tx.user.upsert({
    where: { id: userId },
    create: {
      id: userId,
      name: cleanName || 'Demo User',
      email: `${userId}@travoy.demo`,
      tier: 'EXPLORER',
      totalPoints: 0,
      currentPoints: 0,
      level: 1,
    },
    update: {},
  })
}

async function ensureRestArea(tx: any, restAreaId: string) {
  const seed = DEMO_REST_AREAS[restAreaId]
  if (!seed) return null
  return tx.restArea.upsert({
    where: { id: seed.id },
    create: seed,
    update: {
      name: seed.name,
      km: seed.km,
      direction: seed.direction,
      route: seed.route,
      lat: seed.lat,
      lng: seed.lng,
      type: seed.type,
      facilities: seed.facilities,
      description: seed.description,
      isActive: true,
    },
  })
}

async function unlockBadgeIfNeeded(userId: string, condition: keyof typeof BADGES) {
  const badge = BADGES[condition]
  if (!badge) return null

  const savedBadge = await prisma.badge.upsert({
    where: { id: badge.id },
    create: badge,
    update: { isActive: true, condition: badge.condition },
  })

  const unlocked = await prisma.userBadge.upsert({
    where: { userId_badgeId: { userId, badgeId: savedBadge.id } },
    create: { userId, badgeId: savedBadge.id },
    update: {},
  })

  return { name: savedBadge.name, unlockedAt: unlocked.unlockedAt }
}

async function completeMissionIfNeeded(userId: string, missionId: keyof typeof MISSIONS) {
  const mission = MISSIONS[missionId]
  if (!mission) return null

  const savedMission = await prisma.mission.upsert({
    where: { id: mission.id },
    create: mission,
    update: { isActive: true },
  })

  const before = await prisma.userMission.findUnique({ where: { userId_missionId: { userId, missionId: savedMission.id } } })
  if (before?.status === 'COMPLETED' || before?.status === 'CLAIMED') return null

  await prisma.userMission.upsert({
    where: { userId_missionId: { userId, missionId: savedMission.id } },
    create: { userId, missionId: savedMission.id, status: 'COMPLETED', completedAt: new Date() },
    update: { status: 'COMPLETED', completedAt: new Date() },
  })

  return savedMission.title
}

async function evaluateSmallAchievements(userId: string, restAreaId: string, restAreaType: RestAreaType) {
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const sevenAMToday = new Date()
  sevenAMToday.setHours(7, 0, 0, 0)

  const [checkinCount, todayCheckinCount, km57Count, stampCount, badgeCount] = await Promise.all([
    prisma.checkin.count({ where: { userId } }),
    prisma.checkin.count({ where: { userId, createdAt: { gte: todayStart } } }),
    prisma.checkin.count({ where: { userId, restAreaId: 'ra-04' } }),
    prisma.passportProgress.count({ where: { userId, stamped: true, restArea: { type: 'REST_AREA' } } }),
    prisma.userBadge.count({ where: { userId } }),
  ])

  const unlockedBadges: string[] = []
  const completedMissions: string[] = []

  const badgeConditions: Array<keyof typeof BADGES> = []
  if (checkinCount >= 1) badgeConditions.push('FIRST_CHECKIN')
  if (checkinCount >= 5) badgeConditions.push('CHECKIN_5')
  if (stampCount >= 3) badgeConditions.push('STAMP_3')
  if (km57Count >= 3) badgeConditions.push('KM57_3')
  if (new Date() < sevenAMToday) badgeConditions.push('EARLY_BIRD')

  for (const condition of badgeConditions) {
    const result = await unlockBadgeIfNeeded(userId, condition)
    if (result) unlockedBadges.push(result.name)
  }

  const missionIds: Array<keyof typeof MISSIONS> = []
  if (checkinCount >= 1) missionIds.push('m-01')
  if (todayCheckinCount >= 2) missionIds.push('m-02')
  if (restAreaId === 'ra-04') missionIds.push('m-10')
  if (stampCount >= 3) missionIds.push('m-08')
  if (badgeCount + unlockedBadges.length >= 1) missionIds.push('m-09')

  for (const missionId of missionIds) {
    const result = await completeMissionIfNeeded(userId, missionId)
    if (result) completedMissions.push(result)
  }

  return { unlockedBadges, completedMissions }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const restAreaId = String(body.restAreaId || '')
    const userId = String(body.userId || DEMO_USER_ID)
    const lat = typeof body.lat === 'number' ? body.lat : undefined
    const lng = typeof body.lng === 'number' ? body.lng : undefined

    if (!restAreaId) {
      return NextResponse.json({ error: 'restAreaId is required' }, { status: 400 })
    }

    const seed = DEMO_REST_AREAS[restAreaId]
    if (!seed) {
      return NextResponse.json({ error: 'Rest area tidak dikenali di demo map' }, { status: 404 })
    }

    const pointsEarned = POINTS_CONFIG.CHECKIN

    const result = await prisma.$transaction(async (tx) => {
      await ensureDemoUser(tx, userId)
      const restArea = await ensureRestArea(tx, restAreaId)
      if (!restArea) throw new Error('Rest area not found')

      const checkin = await tx.checkin.create({
        data: {
          userId,
          restAreaId,
          lat: lat ?? restArea.lat,
          lng: lng ?? restArea.lng,
          pointsEarned,
        },
        include: { restArea: true },
      })

      await tx.pointsTransaction.create({
        data: {
          userId,
          amount: pointsEarned,
          type: 'EARN',
          description: `Check-in: ${restArea.name}`,
        },
      })

      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          totalPoints: { increment: pointsEarned },
          currentPoints: { increment: pointsEarned },
        },
      })

      const syncedUser = await tx.user.update({
        where: { id: userId },
        data: {
          level: computeLevel(updatedUser.totalPoints),
          tier: computeTier(updatedUser.totalPoints),
        },
      })

      const passportStamp = restArea.type === 'REST_AREA'
        ? await tx.passportProgress.upsert({
            where: { userId_restAreaId: { userId, restAreaId } },
            create: { userId, restAreaId, stamped: true, stampedAt: new Date() },
            update: { stamped: true, stampedAt: new Date() },
          })
        : null

      return { checkin, passportStamp, user: syncedUser, restArea }
    }, { timeout: 15000, maxWait: 15000 })

    const logic = await evaluateSmallAchievements(userId, restAreaId, result.restArea.type)

    return NextResponse.json({
      success: true,
      checkin: result.checkin,
      passportStamp: result.passportStamp,
      pointsEarned,
      completedMissions: logic.completedMissions,
      unlockedBadges: logic.unlockedBadges,
      user: result.user,
      message: `Check-in berhasil! +${pointsEarned} points`,
    })
  } catch (error) {
    console.error('Checkin error:', error)
    return NextResponse.json({
      error: 'Check-in gagal di server',
      detail: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || DEMO_USER_ID

    const checkins = await prisma.checkin.findMany({
      where: { userId },
      include: { restArea: true },
      orderBy: { createdAt: 'desc' },
      take: 30,
    })

    return NextResponse.json({ checkins })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
