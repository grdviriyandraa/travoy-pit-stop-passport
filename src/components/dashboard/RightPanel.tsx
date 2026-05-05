'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, CheckCircle, Lock, Clock, AlertCircle, RefreshCw, Star } from 'lucide-react'
import { cn, formatPoints, getBadgeTierColor, getBadgeTierBg, formatDate } from '@/lib/utils'

interface RightPanelProps {
  activePanel: 'missions' | 'passport' | 'badges' | 'rewards'
  missions: any[]
  user: any
  badges: any[]
  onMissionComplete: () => void
  onRewardRedeem: () => void
}

export function RightPanel({ activePanel, missions, user, badges, onMissionComplete, onRewardRedeem }: RightPanelProps) {
  const userId = user?.id ?? 'user-gerard'
  return (
    <aside className="w-[320px] shrink-0 bg-white border-l border-gray-100 flex flex-col overflow-hidden">
      <AnimatePresence mode="wait">
        {activePanel === 'missions' && <MissionsPanel key="missions" missions={missions} userId={userId} onComplete={onMissionComplete} />}
        {activePanel === 'passport' && <PassportPanel key="passport" userId={userId} />}
        {activePanel === 'badges'   && <BadgesPanel   key="badges"   badges={badges} userId={userId} />}
        {activePanel === 'rewards'  && <RewardsPanel  key="rewards"  user={user} userId={userId} onRedeem={onRewardRedeem} />}
      </AnimatePresence>
    </aside>
  )
}

// ── MISSIONS ─────────────────────────────────────────────────────────────
const MISSION_META: Record<string, { emoji: string; color: string }> = {
  CHECKIN:          { emoji: '📍', color: 'bg-blue-50 border-blue-200' },
  TOLL_CHECK:       { emoji: '💰', color: 'bg-green-50 border-green-200' },
  CCTV_VIEW:        { emoji: '📹', color: 'bg-slate-50 border-slate-200' },
  QR_SCAN:          { emoji: '📱', color: 'bg-violet-50 border-violet-200' },
  PROMO_REDEEM:     { emoji: '🎁', color: 'bg-pink-50 border-pink-200' },
  REPORT_ROAD:      { emoji: '🚨', color: 'bg-red-50 border-red-200' },
  PASSPORT_COMPLETE:{ emoji: '📘', color: 'bg-indigo-50 border-indigo-200' },
  BADGE_UNLOCK:     { emoji: '🏅', color: 'bg-amber-50 border-amber-200' },
}

function MissionsPanel({ missions, userId, onComplete }: { missions: any[]; userId: string; onComplete: () => void }) {
  const [completing, setCompleting] = useState<string | null>(null)
  const [justCompleted, setJustCompleted] = useState<string[]>([])

  const daily   = missions.filter(m => m.isDaily)
  const journey = missions.filter(m => !m.isDaily)

  const completedCount = missions.filter(m => m.userMission?.status === 'COMPLETED' || m.userMission?.status === 'CLAIMED').length
  const totalCount = missions.length
  const pct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  const handleComplete = async (missionId: string) => {
    setCompleting(missionId)
    try {
      const res = await fetch('/api/missions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ missionId, userId }),
      })
      if (res.ok) {
        setJustCompleted(prev => [...prev, missionId])
        onComplete()
      }
    } finally {
      setCompleting(null)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎯</span>
            <div>
              <h2 className="font-black text-gray-900 text-sm">Daily Missions</h2>
              <p className="text-[10px] text-gray-400">{completedCount}/{totalCount} selesai hari ini</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-black text-primary-800">{Math.round(pct)}%</p>
          </div>
        </div>
        {/* Progress */}
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-primary-800 to-secondary rounded-full"
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Daily */}
        <MissionGroup title="Daily Mission" icon={<Clock size={11} className="text-amber-500" />} missions={daily} completing={completing} justCompleted={justCompleted} onComplete={handleComplete} />
        {/* Journey */}
        <MissionGroup title="Journey Tasks" icon={<Star size={11} className="text-primary-500" />} missions={journey} completing={completing} justCompleted={justCompleted} onComplete={handleComplete} />
      </div>
    </motion.div>
  )
}

function MissionGroup({ title, icon, missions, completing, justCompleted, onComplete }: any) {
  if (missions.length === 0) return null
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-2 px-0.5">
        {icon}
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">{title}</p>
      </div>
      <div className="space-y-2">
        {missions.map((m: any) => <MissionCard key={m.id} mission={m} completing={completing} justCompleted={justCompleted} onComplete={onComplete} />)}
      </div>
    </div>
  )
}

function MissionCard({ mission, completing, justCompleted, onComplete }: any) {
  const status = mission.userMission?.status
  const isDone = status === 'COMPLETED' || status === 'CLAIMED' || justCompleted.includes(mission.id)
  const isLoading = completing === mission.id
  const meta = MISSION_META[mission.type] ?? { emoji: '⭐', color: 'bg-gray-50 border-gray-200' }

  return (
    <motion.div
      layout
      className={cn(
        'rounded-2xl p-3 border transition-all',
        isDone ? 'bg-green-50 border-green-200' : `${meta.color} hover:shadow-sm`
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn(
          'w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0',
          isDone ? 'bg-green-100' : 'bg-white shadow-sm'
        )}>
          {isDone ? '✅' : meta.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
            <p className={cn('text-xs font-black truncate', isDone ? 'text-green-700' : 'text-gray-900')}>
              {mission.title}
            </p>
            {mission.isDaily && (
              <span className="text-[9px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-bold shrink-0 border border-amber-200">
                DAILY
              </span>
            )}
          </div>
          <p className="text-[10px] text-gray-500 leading-relaxed">{mission.description}</p>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1">
              <Zap size={10} className="text-secondary" />
              <span className="text-xs font-black text-primary-800">+{mission.points}</span>
              <span className="text-[10px] text-gray-400">pts</span>
            </div>
            {!isDone ? (
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={() => onComplete(mission.id)}
                disabled={isLoading}
                className="text-[10px] font-black text-white bg-primary-800 hover:bg-primary-700 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-colors shadow-sm"
              >
                {isLoading ? '...' : 'Klaim ✓'}
              </motion.button>
            ) : (
              <span className="text-[10px] font-bold text-green-600 flex items-center gap-1">
                <CheckCircle size={10} /> Selesai
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// ── PASSPORT ─────────────────────────────────────────────────────────────
function PassportPanel({ userId }: { userId: string }) {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/dashboard?userId=${userId}&_=${Date.now()}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
  }, [userId])

  if (loading) return (
    <div className="flex-1 flex items-center justify-center">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        className="w-8 h-8 rounded-full border-4 border-primary-100 border-t-primary-800"
      />
    </div>
  )

  const allRA = data?.restAreas ?? []
  const restOnly = allRA.filter((ra: any) => ra.type === 'REST_AREA')
  const stamped  = restOnly.filter((ra: any) => ra.status === 'completed')
  const pct = restOnly.length > 0 ? (stamped.length / restOnly.length) * 100 : 0

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-white shrink-0">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl">📘</span>
          <div>
            <h2 className="font-black text-gray-900 text-sm">Pit Stop Passport</h2>
            <p className="text-[10px] text-gray-400">Koleksi stamp rest area kamu</p>
          </div>
        </div>
        <div className="bg-white border border-indigo-100 rounded-xl p-3 shadow-sm">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs font-bold text-gray-500">Stamps collected</span>
            <span className="text-sm font-black text-primary-800">{stamped.length} <span className="text-gray-400 font-medium">/ {restOnly.length}</span></span>
          </div>
          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary-800 via-primary-600 to-secondary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
            />
          </div>
          <p className="text-[10px] text-gray-400 mt-1">{pct.toFixed(0)}% rute Jakarta–Cikampek selesai</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Stamp grid */}
        <div>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 px-0.5">Rest Area Stamps</p>
          <div className="grid grid-cols-2 gap-2">
            {restOnly.map((ra: any) => <StampCard key={ra.id} ra={ra} />)}
          </div>
        </div>

        {/* Badges */}
        <div>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 px-0.5">Badges Earned</p>
          {(data?.badges ?? []).length === 0 ? (
            <div className="text-center py-4 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-2xl mb-1">🔒</p>
              <p className="text-xs text-gray-400 font-medium">Belum ada badge</p>
              <p className="text-[10px] text-gray-300">Check-in untuk unlock!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {(data?.badges ?? []).map((ub: any, i: number) => (
                <motion.div
                  key={ub.id ?? i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className="flex items-center gap-3 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200/60 rounded-2xl p-2.5"
                >
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br shrink-0 shadow-sm', getBadgeTierColor(ub.badge?.tier))}>
                    <span className="text-lg">🏅</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-gray-900 truncate">{ub.badge?.name ?? 'Badge'}</p>
                    <p className="text-[10px] text-gray-400 truncate">{ub.badge?.description}</p>
                    <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded border mt-0.5 inline-block', getBadgeTierBg(ub.badge?.tier))}>
                      {ub.badge?.tier}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function StampCard({ ra }: { ra: any }) {
  const isCompleted = ra.status === 'completed'
  const isVisited   = ra.status === 'visited'

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={cn(
        'relative rounded-2xl p-3 border text-center overflow-hidden cursor-default',
        isCompleted ? 'bg-primary-50 border-primary-200 shadow-sm' : 'bg-gray-50 border-gray-200'
      )}
    >
      {/* Stamp overlay */}
      {isCompleted && (
        <motion.div
          initial={{ scale: 0, rotate: -15 }}
          animate={{ scale: 1, rotate: -8 }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <div className="w-14 h-14 rounded-xl border-[3px] border-primary-800/20 opacity-100" />
        </motion.div>
      )}
      <p className="text-xl mb-1 relative">🏪</p>
      <p className={cn('text-[10px] font-black leading-tight relative', isCompleted ? 'text-primary-800' : 'text-gray-500')}>
        {ra.name?.replace('Rest Area ', '') ?? `KM ${ra.km}`}
      </p>
      <p className="text-[9px] text-gray-400 mt-0.5 relative">KM {ra.km}</p>
      <div className="mt-1.5 relative">
        {isCompleted ? (
          <span className="text-[9px] font-black text-green-600 flex items-center justify-center gap-0.5">
            <CheckCircle size={8} /> STAMPED
          </span>
        ) : isVisited ? (
          <span className="text-[9px] font-bold text-sky-500">Visited</span>
        ) : (
          <span className="text-[9px] text-gray-300 flex items-center justify-center gap-0.5">
            <Lock size={8} /> Belum
          </span>
        )}
      </div>
    </motion.div>
  )
}


// ── BADGES ───────────────────────────────────────────────────────────────
function BadgesPanel({ badges, userId }: { badges: any[]; userId: string }) {
  const unlocked = badges ?? []
  const [catalog, setCatalog] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/badges?userId=${userId}&_=${Date.now()}`)
      .then(r => r.json())
      .then(d => setCatalog(d.badges ?? []))
      .catch(() => setCatalog([]))
      .finally(() => setLoading(false))
  }, [userId])

  const unlockedIds = new Set(unlocked.map((ub: any) => ub.badgeId ?? ub.badge?.id ?? ub.id))
  const displayBadges = catalog.length > 0
    ? catalog.map((b: any) => ({ ...b, isUnlocked: b.isUnlocked || unlockedIds.has(b.id) }))
    : unlocked.map((ub: any) => ({ ...(ub.badge ?? ub), isUnlocked: true, unlockedAt: ub.unlockedAt }))
  const earned = displayBadges.filter((b: any) => b.isUnlocked)
  const pct = displayBadges.length ? Math.round((earned.length / displayBadges.length) * 100) : 0

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-white shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏅</span>
            <div>
              <h2 className="font-black text-gray-900 text-sm">Badge Collection</h2>
              <p className="text-[10px] text-gray-400">Badge tersimpan dari database user_badges</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-black text-primary-800">{earned.length}/{displayBadges.length}</p>
            <p className="text-[9px] text-gray-400">earned</p>
          </div>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div className="h-full bg-gradient-to-r from-amber-400 to-primary-800 rounded-full" animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {loading && displayBadges.length === 0 ? (
          <div className="flex items-center justify-center py-10">
            <RefreshCw size={18} className="text-primary-600 animate-spin" />
          </div>
        ) : displayBadges.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border border-dashed border-gray-200 bg-gray-50">
            <p className="text-3xl mb-2">🏅</p>
            <p className="text-xs font-bold text-gray-500">Belum ada badge</p>
            <p className="text-[10px] text-gray-400 mt-1">Check-in pertama akan masuk ke tab ini.</p>
          </div>
        ) : (
          displayBadges.map((badge: any, i: number) => {
            const unlockedAt = badge.unlockedAt ? formatDate(badge.unlockedAt) : null
            return (
              <motion.div
                key={badge.id ?? i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={cn('rounded-2xl border p-3 transition-all', badge.isUnlocked ? 'bg-amber-50 border-amber-200 shadow-sm' : 'bg-gray-50 border-gray-100 opacity-70')}
              >
                <div className="flex items-start gap-3">
                  <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 shadow-sm', badge.isUnlocked ? 'bg-gradient-to-br from-amber-400 to-yellow-500' : 'bg-gray-200 grayscale')}>
                    {badge.isUnlocked ? '🏅' : '🔒'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-black text-gray-900 truncate">{badge.name}</p>
                      <span className={cn('text-[9px] font-black px-1.5 py-0.5 rounded border shrink-0', getBadgeTierBg(badge.tier))}>{badge.tier}</span>
                    </div>
                    <p className="text-[10px] text-gray-500 leading-relaxed mt-0.5">{badge.description}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className={cn('text-[10px] font-bold', badge.isUnlocked ? 'text-green-600' : 'text-gray-400')}>
                        {badge.isUnlocked ? '✅ Didapatkan' : '🔒 Belum didapatkan'}
                      </span>
                      {unlockedAt && <span className="text-[9px] text-gray-400">{unlockedAt}</span>}
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })
        )}
      </div>
    </motion.div>
  )
}

// ── REWARDS ───────────────────────────────────────────────────────────────
const REWARD_META: Record<string, { emoji: string; gradient: string; tag: string }> = {
  FB_DISCOUNT:   { emoji: '🍔', gradient: 'from-orange-50 to-red-50', tag: 'F&B' },
  CASHBACK:      { emoji: '💰', gradient: 'from-green-50 to-emerald-50', tag: 'Cashback' },
  EMONEY_TOPUP:  { emoji: '💳', gradient: 'from-blue-50 to-indigo-50', tag: 'E-Money' },
  TENANT_VOUCHER:{ emoji: '🛍️', gradient: 'from-purple-50 to-violet-50', tag: 'Voucher' },
}

function RewardsPanel({ user, userId, onRedeem }: { user: any; userId: string; onRedeem: () => void }) {
  const [rewards, setRewards] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [redeeming, setRedeeming] = useState<string | null>(null)
  const [redeemResult, setRedeemResult] = useState<{ code: string; title: string } | null>(null)
  const [filter, setFilter] = useState<string>('ALL')

  const fetchRewards = async () => {
    const res = await fetch('/api/rewards')
    const d = await res.json()
    setRewards(d.rewards ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchRewards() }, [])

  const handleRedeem = async (rewardId: string, rewardTitle: string) => {
    setRedeeming(rewardId)
    try {
      const res = await fetch('/api/rewards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rewardId, userId }),
      })
      const d = await res.json()
      if (res.ok) {
        setRedeemResult({ code: d.code, title: rewardTitle })
        onRedeem()
        setTimeout(() => setRedeemResult(null), 4000)
      }
    } finally {
      setRedeeming(null)
    }
  }

  const FILTERS = ['ALL', 'F&B', 'Cashback', 'E-Money', 'Voucher']
  const filtered = filter === 'ALL' ? rewards : rewards.filter(r => REWARD_META[r.type]?.tag === filter)
  const currentPts = user?.currentPoints ?? 0

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-white shrink-0">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl">🎁</span>
          <div>
            <h2 className="font-black text-gray-900 text-sm">Reward Store</h2>
            <p className="text-[10px] text-gray-400">Tukarkan poin kamu dengan reward keren!</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-primary-800 rounded-xl px-3 py-2 shadow-md">
          <Zap size={13} className="text-secondary" />
          <span className="text-secondary font-black">{formatPoints(currentPts)}</span>
          <span className="text-primary-300 text-xs">pts tersedia</span>
          <div className="ml-auto w-px h-4 bg-primary-600" />
          <span className="text-primary-300 text-[10px]">Total: {formatPoints(user?.totalPoints)}</span>
        </div>
      </div>

      {/* Redeem success banner */}
      <AnimatePresence>
        {redeemResult && (
          <motion.div
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            className="mx-3 mt-2 overflow-hidden"
          >
            <div className="bg-green-50 border border-green-200 rounded-2xl p-3">
              <p className="font-black text-green-700 text-xs flex items-center gap-1.5">
                <CheckCircle size={12} /> Berhasil di-redeem!
              </p>
              <p className="text-xs text-green-600 mt-0.5">{redeemResult.title}</p>
              <div className="mt-2 bg-white border border-green-200 rounded-xl px-3 py-2 flex items-center justify-between">
                <span className="text-[10px] text-gray-400">Kode voucher</span>
                <span className="font-mono font-black text-xs text-primary-800 tracking-widest">{redeemResult.code}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter chips */}
      <div className="px-3 pt-2 pb-1 flex gap-1.5 overflow-x-auto scrollbar-none shrink-0">
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              'shrink-0 text-[10px] font-bold px-2.5 py-1.5 rounded-full border transition-all',
              filter === f
                ? 'bg-primary-800 text-white border-primary-800 shadow-sm'
                : 'bg-white text-gray-500 border-gray-200 hover:border-primary-300'
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Rewards list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {loading ? (
          <div className="flex justify-center py-8">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
              className="w-8 h-8 rounded-full border-4 border-primary-100 border-t-primary-800"
            />
          </div>
        ) : (
          filtered.map(reward => {
            const meta  = REWARD_META[reward.type] ?? { emoji: '🎁', gradient: 'from-gray-50 to-white', tag: '' }
            const canBuy = currentPts >= reward.pointsCost
            const isLoading = redeeming === reward.id

            return (
              <motion.div
                key={reward.id}
                whileHover={{ scale: 1.01 }}
                className={cn('rounded-2xl p-3 border border-gray-200 bg-gradient-to-r transition-all', meta.gradient, canBuy && 'hover:shadow-md')}
              >
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center text-2xl shadow-sm border border-gray-100 shrink-0">
                    {meta.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-1.5 flex-wrap mb-0.5">
                      <p className="text-xs font-black text-gray-900 leading-tight">{reward.title}</p>
                      <span className="shrink-0 text-[9px] bg-white/80 border border-gray-200 text-gray-500 px-1.5 py-0.5 rounded-full font-bold">{meta.tag}</span>
                    </div>
                    <p className="text-[10px] text-gray-500 leading-relaxed">{reward.description}</p>

                    {/* Voucher-style bottom */}
                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-dashed border-gray-200">
                      <div className="flex items-center gap-1">
                        <Zap size={11} className="text-amber-500" />
                        <span className={cn('text-xs font-black', canBuy ? 'text-primary-800' : 'text-red-400')}>
                          {reward.pointsCost} pts
                        </span>
                        <span className="text-[10px] text-gray-300">• Stok: {reward.stock}</span>
                      </div>
                      <motion.button
                        whileTap={{ scale: 0.93 }}
                        onClick={() => handleRedeem(reward.id, reward.title)}
                        disabled={!canBuy || isLoading}
                        className={cn(
                          'text-[10px] font-black px-3 py-1.5 rounded-xl transition-all',
                          canBuy
                            ? 'bg-primary-800 text-white hover:bg-primary-700 shadow-sm shadow-primary-200'
                            : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                        )}
                      >
                        {isLoading ? '...' : canBuy ? 'Redeem' : 'Pts kurang'}
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })
        )}
      </div>
    </motion.div>
  )
}
