// src/app/api/admin/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { ensureDemoCatalog, evaluateGameLogic, syncUserProgress } from '@/lib/game-logic'

export async function GET(request: NextRequest) {
  try {
    await ensureDemoCatalog()
    const { searchParams } = new URL(request.url)
    const resource = searchParams.get('resource')

    switch (resource) {
      case 'users': {
        const users = await prisma.user.findMany({ include: { _count: { select: { checkins: true, userBadges: true, userMissions: true, redemptions: true, passportProgress: true } } }, orderBy: { totalPoints: 'desc' } })
        return NextResponse.json({ users })
      }
      case 'rest_areas': {
        const restAreas = await prisma.restArea.findMany({ include: { _count: { select: { checkins: true, passportProgress: true } } }, orderBy: [{ km: 'asc' }, { name: 'asc' }] })
        return NextResponse.json({ restAreas })
      }
      case 'missions': {
        const missions = await prisma.mission.findMany({ include: { _count: { select: { userMissions: true } }, restArea: true }, orderBy: { createdAt: 'desc' } })
        return NextResponse.json({ missions })
      }
      case 'badges': {
        const badges = await prisma.badge.findMany({ include: { _count: { select: { userBadges: true } } }, orderBy: [{ tier: 'asc' }, { createdAt: 'desc' }] })
        return NextResponse.json({ badges })
      }
      case 'rewards': {
        const rewards = await prisma.reward.findMany({ include: { _count: { select: { redemptions: true } } }, orderBy: { pointsCost: 'asc' } })
        return NextResponse.json({ rewards })
      }
      case 'stats': {
        const [totalUsers, totalCheckins, totalRedemptions, totalPointsEarned, totalPointsSpent, totalBadges, totalUserBadges, totalMissionsCompleted, recentBadgeUnlocks, recentRedemptions, recentCheckins] = await Promise.all([
          prisma.user.count(),
          prisma.checkin.count(),
          prisma.redemption.count(),
          prisma.pointsTransaction.aggregate({ where: { type: 'EARN' }, _sum: { amount: true } }),
          prisma.pointsTransaction.aggregate({ where: { type: 'SPEND' }, _sum: { amount: true } }),
          prisma.badge.count({ where: { isActive: true } }),
          prisma.userBadge.count(),
          prisma.userMission.count({ where: { status: { in: ['COMPLETED', 'CLAIMED'] } } }),
          prisma.userBadge.findMany({ include: { user: true, badge: true }, orderBy: { unlockedAt: 'desc' }, take: 8 }),
          prisma.redemption.findMany({ include: { user: true, reward: true }, orderBy: { createdAt: 'desc' }, take: 8 }),
          prisma.checkin.findMany({ include: { user: true, restArea: true }, orderBy: { createdAt: 'desc' }, take: 30 }),
        ])
        return NextResponse.json({
          totalUsers,
          totalCheckins,
          totalRedemptions,
          totalPointsEarned: totalPointsEarned._sum.amount || 0,
          totalPointsSpent: Math.abs(totalPointsSpent._sum.amount || 0),
          totalBadges,
          totalUserBadges,
          totalMissionsCompleted,
          recentBadgeUnlocks,
          recentRedemptions,
          recentCheckins,
          checkinsByDay: groupByDay(recentCheckins),
        })
      }
      default:
        return NextResponse.json({ error: 'Invalid resource' }, { status: 400 })
    }
  } catch (error) {
    console.error('Admin GET error:', error)
    return NextResponse.json({ error: 'Internal server error', detail: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureDemoCatalog()
    const body = await request.json()
    const resource = body.resource

    if (resource === 'badge') {
      const badge = await prisma.badge.create({
        data: {
          name: body.name || 'Badge Demo Baru',
          description: body.description || 'Badge dibuat dari Admin Demo Panel.',
          tier: body.tier || 'COMMON',
          iconName: body.iconName || 'Trophy',
          condition: body.condition || `ADMIN_${Date.now()}`,
          isActive: body.isActive ?? true,
        },
      })
      return NextResponse.json({ success: true, badge })
    }

    if (resource === 'reward') {
      const reward = await prisma.reward.create({
        data: {
          title: body.title || 'Kupon Demo Baru',
          description: body.description || 'Kupon dibuat dari Admin Demo Panel. Catatan rekayasa: dapat di-redeem memakai poin user.',
          type: body.type || 'TENANT_VOUCHER',
          pointsCost: Number(body.pointsCost ?? 100),
          value: body.value || 'Demo Coupon',
          stock: Number(body.stock ?? 25),
          isActive: body.isActive ?? true,
        },
      })
      return NextResponse.json({ success: true, reward })
    }

    if (resource === 'mission') {
      const mission = await prisma.mission.create({
        data: {
          title: body.title || 'Misi Demo Baru',
          description: body.description || 'Misi dibuat dari Admin Demo Panel.',
          type: body.type || 'CHECKIN',
          points: Number(body.points ?? 100),
          isDaily: Boolean(body.isDaily ?? false),
          restAreaId: body.restAreaId || null,
          iconName: body.iconName || null,
          isActive: body.isActive ?? true,
        },
      })
      return NextResponse.json({ success: true, mission })
    }

    if (resource === 'sync_user') {
      const userId = body.userId || 'user-gerard'
      const logic = await evaluateGameLogic(userId)
      const user = await syncUserProgress(userId)
      return NextResponse.json({ success: true, ...logic, user })
    }

    return NextResponse.json({ error: 'Unsupported resource' }, { status: 400 })
  } catch (error) {
    console.error('Admin POST error:', error)
    return NextResponse.json({ error: 'Internal server error', detail: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}

function groupByDay(checkins: any[]) {
  const map = new Map<string, number>()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i)
    const label = d.toLocaleDateString('id-ID', { weekday: 'short' })
    map.set(label, 0)
  }
  checkins.forEach(c => {
    const label = new Date(c.createdAt).toLocaleDateString('id-ID', { weekday: 'short' })
    if (map.has(label)) map.set(label, (map.get(label) || 0) + 1)
  })
  return Array.from(map.entries()).map(([name, checkins]) => ({ name, checkins }))
}
