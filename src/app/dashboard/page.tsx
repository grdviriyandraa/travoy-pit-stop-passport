'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sidebar } from '@/components/sidebar/Sidebar'
import { TopBar } from '@/components/dashboard/TopBar'
import { RouteMap } from '@/components/map/RouteMap'
import { RightPanel } from '@/components/dashboard/RightPanel'
import { CheckinModal } from '@/components/map/CheckinModal'
import { PointsPopup } from '@/components/dashboard/PointsPopup'
import { BadgeUnlockToast } from '@/components/dashboard/BadgeUnlockToast'
import { RefreshCw } from 'lucide-react'

export default function DashboardPage() {
  const [userId, setUserId] = useState('user-gerard')
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [initialLoading, setInitialLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [selectedRestArea, setSelectedRestArea] = useState<any>(null)
  const [showCheckinModal, setShowCheckinModal] = useState(false)
  const [pointsNotif, setPointsNotif] = useState<{ points: number } | null>(null)
  const [badgeNotifs, setBadgeNotifs] = useState<string[]>([])
  const [activePanel, setActivePanel] = useState<'missions' | 'passport' | 'badges' | 'rewards'>('missions')
  const [refreshKey, setRefreshKey] = useState(0)

  // Sync userId from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('travoy_demo_user')
    if (saved && ['user-gerard','user-angelin','user-tony'].includes(saved)) {
      setUserId(saved)
    }
  }, [])

  const handleUserSwitch = (newId: string) => {
    localStorage.setItem('travoy_demo_user', newId)
    setUserId(newId)
    setRefreshKey(k => k + 1)
  }

  const fetchDashboard = useCallback(async (silent = false) => {
    if (!silent) setInitialLoading(true)
    else setRefreshing(true)
    try {
      const res = await fetch(`/api/dashboard?userId=${userId}&_=${Date.now()}`)
      const data = await res.json()
      if (!data.error) setDashboardData(data)
    } catch (err) {
      console.error('Dashboard fetch error:', err)
    } finally {
      setInitialLoading(false)
      setRefreshing(false)
    }
  }, [userId])

  useEffect(() => { fetchDashboard(false) }, [userId])
  useEffect(() => { if (refreshKey > 0) fetchDashboard(true) }, [refreshKey])

  const handleStopClick = (stop: any) => {
    setSelectedRestArea(stop)
    setShowCheckinModal(true)
  }

  const handleCheckinSuccess = (result: any) => {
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

  // Full-page loading only on first visit
  if (initialLoading && !dashboardData) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gradient-to-br from-primary-900 to-primary-800">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-5"
        >
          <div className="relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
              className="w-16 h-16 rounded-full border-4 border-primary-600 border-t-secondary"
            />
            <div className="absolute inset-0 flex items-center justify-center text-2xl">🛣️</div>
          </div>
          <div className="text-center">
            <p className="font-black text-white text-xl tracking-tight">Travoy Pit Stop Passport</p>
            <p className="text-primary-300 text-sm mt-1">Memuat rute perjalanan kamu...</p>
          </div>
          <div className="flex gap-1.5">
            {[0,1,2].map(i => (
              <motion.div key={i}
                className="w-2 h-2 rounded-full bg-secondary"
                animate={{ y: [0,-6,0] }}
                transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
              />
            ))}
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-gray-50 flex flex-col">

      {/* Top bar */}
      <TopBar
        user={dashboardData?.user}
        stats={dashboardData}
        userId={userId}
        onUserSwitch={handleUserSwitch}
        refreshing={refreshing}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar */}
        <Sidebar
          user={dashboardData?.user}
          stats={dashboardData}
          activePanel={activePanel}
          onPanelChange={setActivePanel}
        />

        {/* ── CENTER: Route Map ── */}
        <main className="flex-1 relative overflow-hidden flex flex-col">
          <RouteMap
            restAreas={dashboardData?.restAreas || []}
            onStopClick={handleStopClick}
            userLocation="ra-04"
          />

          {/* Silent refresh indicator */}
          <AnimatePresence>
            {refreshing && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-3 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
              >
                <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-2 shadow-lg border border-gray-200">
                  <RefreshCw size={11} className="text-primary-800 animate-spin" />
                  <span className="text-[10px] font-bold text-primary-800">Memperbarui...</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Right panel */}
        <RightPanel
          activePanel={activePanel}
          missions={dashboardData?.activeMissions || []}
          user={dashboardData?.user}
          badges={dashboardData?.badges || []}
          onMissionComplete={() => setRefreshKey(k => k + 1)}
          onRewardRedeem={() => setRefreshKey(k => k + 1)}
        />
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showCheckinModal && selectedRestArea && (
          <CheckinModal
            restArea={selectedRestArea}
            userId={userId}
            onSuccess={handleCheckinSuccess}
            onClose={() => setShowCheckinModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {pointsNotif && <PointsPopup points={pointsNotif.points} onDone={() => setPointsNotif(null)} />}
      </AnimatePresence>

      <AnimatePresence>
        {badgeNotifs.length > 0 && (
          <BadgeUnlockToast badges={badgeNotifs} onDone={() => setBadgeNotifs([])} />
        )}
      </AnimatePresence>
    </div>
  )
}
