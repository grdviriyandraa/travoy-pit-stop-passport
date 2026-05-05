// src/app/api/passport/route.ts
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

    const [restAreas, passportProgress] = await Promise.all([
      prisma.restArea.findMany({ where: { isActive: true, type: 'REST_AREA' }, orderBy: { km: 'asc' } }),
      prisma.passportProgress.findMany({ where: { userId }, include: { restArea: true } }),
    ])

    const progressMap = new Map(passportProgress.map(pp => [pp.restAreaId, pp]))
    const stamps = restAreas.map(ra => ({
      restArea: ra,
      stamped: progressMap.get(ra.id)?.stamped || false,
      stampedAt: progressMap.get(ra.id)?.stampedAt || null,
    }))
    const totalStamped = stamps.filter(s => s.stamped).length

    return NextResponse.json({ stamps, totalStamped, totalRestAreas: restAreas.length, progress: restAreas.length > 0 ? (totalStamped / restAreas.length) * 100 : 0 })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
