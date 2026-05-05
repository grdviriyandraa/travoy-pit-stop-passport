from pathlib import Path
p=Path('/mnt/data/travoy_work/src/lib/game-logic.ts')
s=p.read_text()
old="""export async function ensureDemoCatalog() {
  await prisma.user.upsert({
    where: { id: 'user-gerard' },
    update: {},
    create: { id: 'user-gerard', name: 'Gerard', email: 'gerard@travoy.id', tier: 'EXPLORER', totalPoints: 0, currentPoints: 0, level: 1 },
  })

  for (const ra of DEMO_REST_AREAS) {
    await prisma.restArea.upsert({
      where: { id: ra.id },
      update: { name: ra.name, km: ra.km, direction: ra.direction, route: ra.route, lat: ra.lat, lng: ra.lng, type: ra.type as any, facilities: [...ra.facilities], description: ra.description, isActive: true },
      create: { ...ra, type: ra.type as any, facilities: [...ra.facilities] },
    })
  }

  for (const badge of BADGE_CATALOG) {
    const { id, ...data } = badge
    await prisma.badge.upsert({ where: { id }, update: { ...data, isActive: true }, create: { id, ...data, isActive: true } })
  }
  for (const mission of MISSION_CATALOG) {
    const { id, ...data } = mission
    await prisma.mission.upsert({ where: { id }, update: { ...data, type: mission.type as any, isActive: true }, create: { id, ...data, type: mission.type as any, isActive: true } })
  }
  for (const reward of REWARD_CATALOG) {
    const { id, ...data } = reward
    await prisma.reward.upsert({ where: { id }, update: { ...data, type: reward.type as any, isActive: true }, create: { id, ...data, type: reward.type as any, isActive: true } })
  }
}
"""
new="""let catalogReadyPromise: Promise<void> | null = null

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
"""
if old not in s:
    raise SystemExit('ensure block not found')
s=s.replace(old,new)
p.write_text(s)
print('[OK] patched ensureDemoCatalog')
