// src/app/api/missions/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { DEMO_USER_ID } from '@/lib/utils'
import { ensureDemoCatalog, evaluateGameLogic, syncUserProgress } from '@/lib/game-logic'

export async function GET(request: NextRequest) {
  try {
    await ensureDemoCatalog()
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || DEMO_USER_ID
    const type = searchParams.get('type')

    const missions = await prisma.mission.findMany({
      where: { isActive: true, ...(type === 'daily' ? { isDaily: true } : {}) },
      include: { userMissions: { where: { userId } }, restArea: true },
      orderBy: [{ isDaily: 'desc' }, { createdAt: 'asc' }],
    })

    return NextResponse.json({ missions: missions.map(m => ({ ...m, userMission: m.userMissions[0] || null })) })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureDemoCatalog()
    const body = await request.json()
    const { missionId, userId = DEMO_USER_ID } = body

    const mission = await prisma.mission.findUnique({ where: { id: missionId } })
    if (!mission) return NextResponse.json({ error: 'Mission not found' }, { status: 404 })

    const existing = await prisma.userMission.findUnique({ where: { userId_missionId: { userId, missionId } } })
    if (existing?.status === 'COMPLETED' || existing?.status === 'CLAIMED') {
      return NextResponse.json({ error: 'Mission already completed' }, { status: 409 })
    }

    if (existing) {
      await prisma.userMission.update({ where: { userId_missionId: { userId, missionId } }, data: { status: 'COMPLETED', completedAt: new Date() } })
    } else {
      await prisma.userMission.create({ data: { userId, missionId, status: 'COMPLETED', completedAt: new Date() } })
    }

    await prisma.pointsTransaction.create({ data: { userId, amount: mission.points, type: 'EARN', description: `Mission selesai: ${mission.title}` } })
    const logic = await evaluateGameLogic(userId)
    const user = await syncUserProgress(userId)

    return NextResponse.json({
      success: true,
      pointsEarned: mission.points,
      unlockedBadges: logic.unlockedBadges,
      completedMissions: [mission.title, ...logic.completedMissions],
      user,
      message: `Mission "${mission.title}" selesai! +${mission.points} points`,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error', detail: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
