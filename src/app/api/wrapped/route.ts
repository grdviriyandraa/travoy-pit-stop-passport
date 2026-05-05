// src/app/api/wrapped/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { DEMO_USER_ID } from '@/lib/utils'
import { ensureDemoCatalog, evaluateGameLogic, syncUserProgress } from '@/lib/game-logic'

export async function GET(request: NextRequest) {
  try {
    await ensureDemoCatalog()

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || DEMO_USER_ID

    await evaluateGameLogic(userId)
    const user = await syncUserProgress(userId)

    const [checkins, missions, badges, transactions, redemptions, passport] = await Promise.all([
      prisma.checkin.findMany({
        where: { userId },
        include: { restArea: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.userMission.findMany({
        where: { userId, status: { in: ['COMPLETED', 'CLAIMED'] } },
        include: { mission: true },
        orderBy: { completedAt: 'desc' },
      }),
      prisma.userBadge.findMany({
        where: { userId },
        include: { badge: true },
        orderBy: { unlockedAt: 'desc' },
      }),
      prisma.pointsTransaction.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.redemption.findMany({
        where: { userId },
        include: { reward: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.passportProgress.findMany({
        where: { userId, stamped: true },
        include: { restArea: true },
        orderBy: { stampedAt: 'desc' },
      }),
    ])

    const restAreaVisits: Record<string, { restArea: any; count: number }> = {}

    checkins.forEach((c) => {
      if (!restAreaVisits[c.restAreaId]) {
        restAreaVisits[c.restAreaId] = { restArea: c.restArea, count: 0 }
      }
      restAreaVisits[c.restAreaId].count++
    })

    const favoriteRestArea = Object.values(restAreaVisits).sort((a, b) => b.count - a.count)[0]?.restArea

    const uniqueRestAreas = Array.from(
      new Map(checkins.map((c) => [c.restAreaId, c.restArea])).values()
    )

    const earnedPoints = transactions
      .filter((t) => t.type === 'EARN')
      .reduce((sum, t) => sum + t.amount, 0)

    const spentPoints = Math.abs(
      transactions
        .filter((t) => t.type === 'SPEND')
        .reduce((sum, t) => sum + t.amount, 0)
    )

    return NextResponse.json({
      user,
      totalCheckins: checkins.length,
      totalPoints: user.totalPoints,
      currentPoints: user.currentPoints,
      totalPointsEarned: earnedPoints,
      totalPointsSpent: spentPoints,
      totalMissions: missions.length,
      totalBadges: badges.length,
      totalRedemptions: redemptions.length,
      totalStamps: passport.length,
      favoriteRestArea,
      restAreasVisited: uniqueRestAreas,
      badgesUnlocked: badges.map((ub) => ({ ...ub.badge, unlockedAt: ub.unlockedAt })),
      missionsCompleted: missions.map((um) => ({ ...um.mission, completedAt: um.completedAt })),
      rewardsRedeemed: redemptions.map((r) => ({
        ...r.reward,
        code: r.code,
        status: r.status,
        redeemedAt: r.createdAt,
      })),
      passportStamps: passport.map((p) => ({ ...p.restArea, stampedAt: p.stampedAt })),
      recentActivity: transactions.slice(0, 12),
      topMoment: checkins[0]
        ? `Check-in di ${checkins[0].restArea.name}`
        : redemptions[0]
          ? `Redeem ${redemptions[0].reward.title}`
          : 'Mulai perjalanan!',
      checkinsByMonth: getCheckinsByMonth(checkins),
    })
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Internal server error',
        detail: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

function getCheckinsByMonth(checkins: any[]) {
  const months: Record<string, number> = {}

  checkins.forEach((c) => {
    const month = new Date(c.createdAt).toLocaleDateString('id-ID', {
      month: 'short',
      year: '2-digit',
    })
    months[month] = (months[month] || 0) + 1
  })

  return Object.entries(months).map(([month, count]) => ({ month, count }))
}