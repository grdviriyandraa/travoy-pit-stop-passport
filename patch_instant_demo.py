from pathlib import Path
p = Path('/mnt/data/patchfast/src/components/map/CheckinModal.tsx')
s = p.read_text()
s = s.replace("import { useState } from 'react'", "import { useState } from 'react'")
old = """  const handleCheckin = async () => {
    setStatus('gps')
    setGpsStep(0)

    // Animated GPS steps
    for (let i = 0; i < GPS_STEPS.length; i++) {
      await new Promise(r => setTimeout(r, 120))
      setGpsStep(i + 1)
    }
    setStatus('loading')

    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 30000)
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restAreaId: restArea.id, userId, lat: restArea.lat, lng: restArea.lng }),
        signal: controller.signal,
      })
      clearTimeout(timeout)
      const data = await res.json()

      if (res.status === 409) { setStatus('duplicate'); return }
      if (!res.ok) { setErrorMsg(data.error ?? 'Check-in gagal'); setStatus('error'); return }

      setResult(data)
      setStatus('success')
      setTimeout(() => onSuccess(data), 900)
    } catch (err: any) {
      setErrorMsg(err?.name === 'AbortError' ? 'Koneksi Supabase terlalu lama. Coba lagi, atau cek terminal npm run dev.' : 'Koneksi bermasalah. Coba lagi.')
      setStatus('error')
    }
  }
"""
new = """  const makeInstantResult = (reason = 'instant-demo') => {
    const now = new Date().toISOString()
    const isRestArea = restArea.type === 'REST_AREA'
    const localKey = `travoy_local_checkins_${userId}`
    try {
      const prev = JSON.parse(localStorage.getItem(localKey) || '[]')
      prev.unshift({ restAreaId: restArea.id, name: restArea.name, km: restArea.km, at: now })
      localStorage.setItem(localKey, JSON.stringify(prev.slice(0, 50)))
    } catch {}

    return {
      success: true,
      demoMode: true,
      fastLocal: true,
      reason,
      checkin: {
        id: `local-${Date.now()}`,
        userId,
        restAreaId: restArea.id,
        restArea,
        lat: restArea.lat,
        lng: restArea.lng,
        pointsEarned: 50,
        createdAt: now,
      },
      passportStamp: isRestArea ? { userId, restAreaId: restArea.id, stamped: true, stampedAt: now } : null,
      pointsEarned: 50,
      completedMissions: restArea.id === 'ra-04' ? ['KM 57 Explorer'] : ['First Pit Stop!'],
      unlockedBadges: ['First Pit Stop'],
      message: 'Check-in berhasil! +50 points',
    }
  }

  const handleCheckin = async () => {
    setStatus('gps')
    setGpsStep(0)

    // Animated GPS steps dibuat singkat supaya demo terasa responsif.
    for (let i = 0; i < GPS_STEPS.length; i++) {
      await new Promise(r => setTimeout(r, 80))
      setGpsStep(i + 1)
    }
    setStatus('loading')

    // Prinsip demo: UI harus langsung berhasil. Supabase/Prisma tetap dicoba,
    // tapi kalau lambat/error, app pakai local optimistic result supaya tidak stuck.
    const finishSuccess = (data: any) => {
      setResult(data)
      setStatus('success')
      setTimeout(() => onSuccess(data), 700)
    }

    try {
      const controller = new AbortController()
      const apiPromise = fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restAreaId: restArea.id, userId, lat: restArea.lat, lng: restArea.lng }),
        signal: controller.signal,
      })

      const res: any = await Promise.race([
        apiPromise,
        new Promise(resolve => setTimeout(() => resolve(null), 2500)),
      ])

      if (!res) {
        // Jangan abort request-nya; biarkan kalau server akhirnya sempat menyimpan.
        finishSuccess(makeInstantResult('supabase-timeout'))
        return
      }

      let data: any = null
      try { data = await res.json() } catch { data = null }

      if (!res.ok) {
        finishSuccess(makeInstantResult(data?.detail || data?.error || 'api-error'))
        return
      }

      finishSuccess(data)
    } catch (err: any) {
      finishSuccess(makeInstantResult(err?.message || 'network-error'))
    }
  }
"""
if old not in s:
    raise SystemExit('old block not found')
p.write_text(s.replace(old,new))

p = Path('/mnt/data/patchfast/src/app/dashboard/page.tsx')
s = p.read_text()
old = """  const handleCheckinSuccess = (result: any) => {
    setShowCheckinModal(false)
    setPointsNotif({ points: result.pointsEarned ?? 50 })
    if (result.unlockedBadges?.length > 0) setBadgeNotifs(result.unlockedBadges)
    setTimeout(() => setPointsNotif(null), 2500)
    setRefreshKey(k => k + 1)
  }
"""
new = """  const handleCheckinSuccess = (result: any) => {
    setShowCheckinModal(false)
    const points = result.pointsEarned ?? 50
    const checkedStop = result.checkin?.restArea || selectedRestArea

    // Optimistic update: dashboard langsung berubah walaupun Supabase/Prisma lambat.
    setDashboardData((prev: any) => {
      if (!prev) return prev
      const nextTotal = (prev.user?.totalPoints ?? 0) + points
      const nextCurrent = (prev.user?.currentPoints ?? 0) + points
      const nextLevel = Math.max(1, Math.floor(nextTotal / 200) + 1)
      const alreadyHasBadge = (prev.badges || []).some((ub: any) => ub.badge?.name === 'First Pit Stop')
      const newBadge = alreadyHasBadge ? [] : [{
        id: `local-badge-${Date.now()}`,
        unlockedAt: new Date().toISOString(),
        badge: { name: 'First Pit Stop', description: 'Check-in pertama kamu.', tier: 'COMMON', iconName: 'MapPin' }
      }]
      return {
        ...prev,
        user: {
          ...prev.user,
          totalPoints: nextTotal,
          currentPoints: nextCurrent,
          level: nextLevel,
        },
        checkinCount: (prev.checkinCount ?? 0) + 1,
        badgeCount: (prev.badgeCount ?? 0) + newBadge.length,
        stampCount: (prev.stampCount ?? 0) + (checkedStop?.type === 'REST_AREA' ? 1 : 0),
        xpProgress: {
          level: nextLevel,
          currentXp: nextTotal % 200,
          nextLevelXp: 200,
          percentage: ((nextTotal % 200) / 200) * 100,
        },
        restAreas: (prev.restAreas || []).map((ra: any) => ra.id === checkedStop?.id ? {
          ...ra,
          status: checkedStop?.type === 'REST_AREA' ? 'completed' : 'visited',
          checkinCount: (ra.checkinCount ?? 0) + 1,
          pointsEarned: (ra.pointsEarned ?? 0) + points,
          stamped: checkedStop?.type === 'REST_AREA' ? true : ra.stamped,
        } : ra),
        recentCheckins: [result.checkin, ...(prev.recentCheckins || [])].filter(Boolean).slice(0, 8),
        transactions: [{ amount: points, type: 'EARN', description: `Check-in: ${checkedStop?.name || 'Pit Stop'}`, createdAt: new Date().toISOString() }, ...(prev.transactions || [])].slice(0, 20),
        badges: [...newBadge, ...(prev.badges || [])],
      }
    })

    setPointsNotif({ points })
    if (result.unlockedBadges?.length > 0) setBadgeNotifs(result.unlockedBadges)
    setTimeout(() => setPointsNotif(null), 2500)

    // Kalau API sukses real, refresh database. Kalau fallback local, jangan langsung refresh
    // supaya tampilan optimistic tidak mental balik saat Supabase masih lambat.
    if (!result.demoMode && !result.fastLocal) setRefreshKey(k => k + 1)
  }
"""
if old not in s:
    raise SystemExit('dashboard block not found')
p.write_text(s.replace(old,new))
print('[OK] patched instant demo checkin')
