// src/app/api/dashboard/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { DEMO_USER_ID } from '@/lib/utils'
import { ensureDemoCatalog, syncUserProgress } from '@/lib/game-logic'

export async function GET(request: NextRequest) {
  try {
    await ensureDemoCatalog()
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || DEMO_USER_ID

    // Keep dashboard responsive: heavy mission/badge evaluation happens when user takes action.
    const syncedUser = await syncUserProgress(userId)

    const [checkinCount, missionCount, badgeCount, stampCount, recentCheckins, activeMissions, badges, transactions, redemptions] = await Promise.all([
      prisma.checkin.count({ where: { userId } }),
      prisma.userMission.count({ where: { userId, status: { in: ['COMPLETED', 'CLAIMED'] } } }),
      prisma.userBadge.count({ where: { userId } }),
      prisma.passportProgress.count({ where: { userId, stamped: true } }),
      prisma.checkin.findMany({ where: { userId }, include: { restArea: true }, orderBy: { createdAt: 'desc' }, take: 8 }),
      prisma.mission.findMany({ where: { isActive: true }, include: { userMissions: { where: { userId } }, restArea: true }, take: 20, orderBy: [{ isDaily: 'desc' }, { createdAt: 'asc' }] }),
      prisma.userBadge.findMany({ where: { userId }, include: { badge: true }, orderBy: { unlockedAt: 'desc' }, take: 20 }),
      prisma.pointsTransaction.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 20 }),
      prisma.redemption.findMany({ where: { userId }, include: { reward: true }, orderBy: { createdAt: 'desc' }, take: 10 }),
    ])

    const restAreas = await prisma.restArea.findMany({
      where: { isActive: true },
      include: { checkins: { where: { userId } }, passportProgress: { where: { userId } } },
      orderBy: [{ km: 'asc' }, { name: 'asc' }],
    })

    const restAreasWithStatus = restAreas.map(ra => {
      const stamped = ra.passportProgress[0]?.stamped ?? false
      const checkinCountForStop = ra.checkins.length
      return {
        ...ra,
        checkinCount: checkinCountForStop,
        stamped,
        stampedAt: ra.passportProgress[0]?.stampedAt ?? null,
        status: stamped ? 'completed' : checkinCountForStop > 0 ? 'visited' : 'available',
      }
    })

    const formattedMissions = activeMissions.map(m => ({ ...m, userMission: m.userMissions[0] || null }))

    return NextResponse.json({
      user: syncedUser,
      checkinCount,
      missionCount,
      badgeCount,
      stampCount,
      recentCheckins,
      activeMissions: formattedMissions,
      restAreas: restAreasWithStatus,
      badges,
      transactions,
      redemptions,
      xpProgress: {
        level: syncedUser.level,
        currentXp: syncedUser.totalPoints % 200,
        nextLevelXp: 200,
        percentage: ((syncedUser.totalPoints % 200) / 200) * 100,
      },
    })
  } catch (error) {
    console.error('Dashboard error:', error)
    return NextResponse.json({ error: 'Internal server error', detail: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
