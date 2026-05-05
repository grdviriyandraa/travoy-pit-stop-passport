// src/app/api/badges/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { DEMO_USER_ID } from '@/lib/utils'
import { ensureDemoCatalog, evaluateGameLogic } from '@/lib/game-logic'

export async function GET(request: NextRequest) {
  try {
    await ensureDemoCatalog()
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || DEMO_USER_ID
    await evaluateGameLogic(userId)

    const badges = await prisma.badge.findMany({
      where: { isActive: true },
      include: { userBadges: { where: { userId } }, _count: { select: { userBadges: true } } },
      orderBy: [{ tier: 'asc' }, { createdAt: 'asc' }],
    })

    return NextResponse.json({
      badges: badges.map(b => ({
        ...b,
        isUnlocked: b.userBadges.length > 0,
        unlockedAt: b.userBadges[0]?.unlockedAt ?? null,
      })),
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
