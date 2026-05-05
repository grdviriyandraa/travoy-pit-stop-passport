from pathlib import Path
p=Path('/mnt/data/travoy_work/src/lib/game-logic.ts')
s=p.read_text()
insert = r'''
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
'''
marker="\nexport async function stampPassportForCheckin"
if marker not in s:
    raise SystemExit('marker not found')
s=s.replace(marker, insert+marker)
p.write_text(s)
print('[OK] added evaluateGameLogicFast')
