// src/app/api/rewards/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { DEMO_USER_ID, generateVoucherCode } from '@/lib/utils'
import { ensureDemoCatalog, evaluateGameLogic, syncUserProgress } from '@/lib/game-logic'

export async function GET() {
  try {
    await ensureDemoCatalog()
    const rewards = await prisma.reward.findMany({ where: { isActive: true }, orderBy: { pointsCost: 'asc' } })
    return NextResponse.json({ rewards })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureDemoCatalog()
    const body = await request.json()
    const { rewardId, userId = DEMO_USER_ID } = body

    const [reward, user] = await Promise.all([
      prisma.reward.findUnique({ where: { id: rewardId } }),
      prisma.user.findUnique({ where: { id: userId } }),
    ])
    if (!reward || !reward.isActive) return NextResponse.json({ error: 'Reward not found' }, { status: 404 })
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    if (reward.stock <= 0) return NextResponse.json({ error: 'Reward out of stock' }, { status: 400 })
    if (user.currentPoints < reward.pointsCost) {
      return NextResponse.json({ error: `Poin tidak cukup. Butuh ${reward.pointsCost} poin, kamu punya ${user.currentPoints} poin.` }, { status: 400 })
    }

    const redemption = await prisma.redemption.create({
      data: { userId, rewardId, code: generateVoucherCode('TRV'), status: 'ACTIVE' },
      include: { reward: true },
    })
    await prisma.reward.update({ where: { id: rewardId }, data: { stock: { decrement: 1 } } })
    await prisma.pointsTransaction.create({ data: { userId, amount: -reward.pointsCost, type: 'SPEND', description: `Redeem kupon: ${reward.title}` } })

    const logic = await evaluateGameLogic(userId)
    const updatedUser = await syncUserProgress(userId)

    return NextResponse.json({
      success: true,
      redemption,
      code: redemption.code,
      pointsSpent: reward.pointsCost,
      user: updatedUser,
      unlockedBadges: logic.unlockedBadges,
      completedMissions: logic.completedMissions,
      message: `Berhasil redeem ${reward.title}!`,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error', detail: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
