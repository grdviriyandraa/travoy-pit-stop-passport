'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Share2, MapPin, Trophy, Star, Zap,
  Target, ChevronRight, ChevronLeft, Download, Repeat2
} from 'lucide-react'
import Link from 'next/link'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Cell, LineChart, Line, PieChart, Pie, RadarChart, Radar,
  PolarGrid, PolarAngleAxis
} from 'recharts'
import { cn, getBadgeTierColor, DEMO_USER_ID, formatPoints, safeNumber } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────
interface WrappedData {
  user?: { name?: string; tier?: string; level?: number; totalPoints?: number }
  totalCheckins?: number
  totalPoints?: number
  totalMissions?: number
  totalBadges?: number
  totalRedemptions?: number
  totalStamps?: number
  totalPointsSpent?: number
  rewardsRedeemed?: Array<{ id: string; title: string; code: string; status: string }>
  passportStamps?: Array<{ id: string; name: string; km: number; stampedAt?: string }>
  favoriteRestArea?: { name?: string; km?: number; route?: string; facilities?: string[] }
  restAreasVisited?: Array<{ id: string; name: string; km: number }>
  badgesUnlocked?: Array<{ id: string; name: string; tier: string; description: string }>
  checkinsByMonth?: Array<{ month: string; count: number }>
  topMoment?: string
}

// ─── Slide list ───────────────────────────────────────────────────────────
const SLIDES = ['intro','checkins','favorite','missions','badges','points','share'] as const
type SlideId = typeof SLIDES[number]

// ─── Main Page ────────────────────────────────────────────────────────────
export default function WrappedPage() {
  const [data, setData] = useState<WrappedData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [slide, setSlide] = useState(0)
  const [direction, setDirection] = useState(1)
  const [isTransitioning, setIsTransitioning] = useState(false)

  useEffect(() => {
    const savedUser = typeof window !== 'undefined' ? localStorage.getItem('travoy_demo_user') : null
    const userId = savedUser || DEMO_USER_ID
    fetch(`/api/wrapped?userId=${userId}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => { setError('Gagal memuat data'); setLoading(false) })
  }, [])

  const navigate = (dir: 1 | -1) => {
    if (isTransitioning) return
    const next = slide + dir
    if (next < 0 || next >= SLIDES.length) return
    setDirection(dir)
    setIsTransitioning(true)
    setTimeout(() => {
      setSlide(next)
      setIsTransitioning(false)
    }, 50)
  }

  if (loading) return <LoadingScreen />
  if (error) return <ErrorScreen message={error} />

  const slideProps = { data: data!, onNext: () => navigate(1), onPrev: () => navigate(-1) }

  return (
    <div className="min-h-screen bg-[#060e4d] flex flex-col relative overflow-hidden select-none">
      {/* Animated background */}
      <BackgroundParticles />

      {/* Top nav */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 pt-5">
        <Link
          href="/dashboard"
          onClick={e => e.stopPropagation()}
          className="flex items-center gap-1.5 text-white/50 hover:text-white text-sm font-medium transition-colors"
        >
          <ArrowLeft size={15} /> Dashboard
        </Link>

        {/* Progress bar */}
        <div className="flex gap-1.5">
          {SLIDES.map((_, i) => (
            <motion.button
              key={i}
              onClick={e => { e.stopPropagation(); setDirection(i > slide ? 1 : -1); setSlide(i) }}
              className={cn('h-1 rounded-full transition-all duration-300 cursor-pointer',
                i === slide ? 'w-8 bg-secondary' :
                i < slide  ? 'w-3 bg-white/50' : 'w-3 bg-white/20'
              )}
            />
          ))}
        </div>

        <span className="text-white/30 text-xs tabular-nums">{slide + 1}/{SLIDES.length}</span>
      </div>

      {/* Slide content */}
      <div className="flex-1 flex items-center justify-center px-4 pt-16 pb-20">
        <div className="w-full max-w-sm">
          <AnimatePresence mode="wait" custom={direction}>
            {SLIDES[slide] === 'intro'    && <SlideIntro    key="intro"    {...slideProps} />}
            {SLIDES[slide] === 'checkins' && <SlideCheckins key="checkins" {...slideProps} />}
            {SLIDES[slide] === 'favorite' && <SlideFavorite key="favorite" {...slideProps} />}
            {SLIDES[slide] === 'missions' && <SlideMissions key="missions" {...slideProps} />}
            {SLIDES[slide] === 'badges'   && <SlideBadges   key="badges"   {...slideProps} />}
            {SLIDES[slide] === 'points'   && <SlidePoints   key="points"   {...slideProps} />}
            {SLIDES[slide] === 'share'    && <SlideShare    key="share"    data={data!} />}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom nav arrows */}
      <div className="absolute bottom-6 left-0 right-0 flex items-center justify-center gap-4 z-20">
        <motion.button
          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
          onClick={() => navigate(-1)}
          disabled={slide === 0}
          className="w-11 h-11 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white disabled:opacity-20 disabled:cursor-not-allowed transition-all hover:bg-white/20"
        >
          <ChevronLeft size={18} />
        </motion.button>

        {slide < SLIDES.length - 1 ? (
          <motion.button
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
            onClick={() => navigate(1)}
            className="px-6 py-2.5 rounded-full bg-secondary text-primary-900 font-bold text-sm flex items-center gap-1.5 shadow-lg shadow-secondary/30"
          >
            Lanjut <ChevronRight size={14} />
          </motion.button>
        ) : (
          <Link href="/dashboard">
            <motion.div
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
              className="px-6 py-2.5 rounded-full bg-secondary text-primary-900 font-bold text-sm flex items-center gap-1.5 shadow-lg"
            >
              Ke Dashboard <ArrowLeft size={14} className="rotate-180" />
            </motion.div>
          </Link>
        )}

        <motion.button
          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
          onClick={() => navigate(1)}
          disabled={slide === SLIDES.length - 1}
          className="w-11 h-11 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white disabled:opacity-20 disabled:cursor-not-allowed transition-all hover:bg-white/20"
        >
          <ChevronRight size={18} />
        </motion.button>
      </div>
    </div>
  )
}

// ─── Background particles ─────────────────────────────────────────────────
function BackgroundParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-5"
        style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '50px 50px' }}
      />
      {/* Glow blobs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-primary-600/20 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-secondary/10 blur-3xl" />
      {/* Floating dots */}
      {[...Array(16)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-white/30 rounded-full"
          style={{ left: `${6 + i * 6}%`, top: `${10 + (i % 5) * 18}%` }}
          animate={{ y: [-8, 8, -8], opacity: [0.2, 0.6, 0.2] }}
          transition={{ duration: 3 + (i % 3), repeat: Infinity, delay: i * 0.3 }}
        />
      ))}
    </div>
  )
}

// ─── Loading/Error ────────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#060e4d] flex flex-col items-center justify-center gap-5">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        className="w-14 h-14 rounded-full border-4 border-primary-600 border-t-secondary"
      />
      <div className="text-center">
        <p className="text-white font-black text-xl">Travoy Wrapped</p>
        <p className="text-primary-300 text-sm mt-1">Merekap perjalanan tol kamu...</p>
      </div>
      <p className="text-secondary/80 text-sm font-bold animate-pulse">#UdahSampaiMana?</p>
    </div>
  )
}

function ErrorScreen({ message }: { message: string }) {
  return (
    <div className="min-h-screen bg-[#060e4d] flex flex-col items-center justify-center gap-4 p-6">
      <div className="text-4xl">⚠️</div>
      <p className="text-white font-bold">{message}</p>
      <Link href="/dashboard" className="bg-secondary text-primary-900 font-bold px-6 py-3 rounded-xl">
        Kembali ke Dashboard
      </Link>
    </div>
  )
}

// ─── Slide wrapper (handles enter/exit animation) ─────────────────────────
function SlideWrapper({ children, custom }: { children: React.ReactNode; custom?: number }) {
  return (
    <motion.div
      custom={custom}
      variants={{
        enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0, scale: 0.97 }),
        center: { x: 0, opacity: 1, scale: 1 },
        exit: (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0, scale: 0.97 }),
      }}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {children}
    </motion.div>
  )
}

// ─── SLIDE 1: Intro ───────────────────────────────────────────────────────
function SlideIntro({ data, onNext }: { data: WrappedData; onNext: () => void; onPrev: () => void }) {
  return (
    <SlideWrapper>
      <div className="text-center py-8">
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', bounce: 0.5, delay: 0.1 }}
          className="text-8xl mb-6 inline-block"
        >
          🛣️
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <p className="text-secondary/80 text-sm font-bold uppercase tracking-widest mb-2">Your 2024 Journey</p>
          <h1 className="text-white font-black text-5xl leading-none mb-1">Travoy</h1>
          <h2 className="text-secondary font-black text-5xl leading-none mb-4">Wrapped</h2>
          <p className="text-primary-300 text-base">Hei, <span className="text-white font-bold">{data?.user?.name ?? 'Pejalan Tol'}!</span></p>
          <p className="text-primary-400 text-sm mt-1">Ini recap perjalanan tol kamu 🎉</p>
        </motion.div>

        {/* Quick stats preview */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 grid grid-cols-4 gap-2"
        >
          {[
            { emoji: '📍', value: safeNumber(data?.totalCheckins), label: 'Check-ins' },
            { emoji: '⚡', value: formatPoints(data?.totalPoints), label: 'Points' },
            { emoji: '🏅', value: safeNumber(data?.totalBadges), label: 'Badges' },
            { emoji: '🎁', value: safeNumber(data?.totalRedemptions), label: 'Kupon' },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.7 + i * 0.1, type: 'spring', bounce: 0.4 }}
              className="bg-white/10 border border-white/15 rounded-2xl p-3 text-center"
            >
              <div className="text-xl mb-1">{s.emoji}</div>
              <p className="text-secondary font-black text-lg">{s.value}</p>
              <p className="text-white/50 text-xs">{s.label}</p>
            </motion.div>
          ))}
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
          className="text-secondary/60 text-xs mt-6 animate-pulse"
        >
          Tap "Lanjut" untuk mulai →
        </motion.p>
      </div>
    </SlideWrapper>
  )
}

// ─── SLIDE 2: Check-ins ───────────────────────────────────────────────────
function SlideCheckins({ data }: { data: WrappedData; onNext: () => void; onPrev: () => void }) {
  const total = safeNumber(data?.totalCheckins)
  const byMonth = data?.checkinsByMonth ?? []
  const visited = data?.restAreasVisited ?? []

  return (
    <SlideWrapper>
      <div className="text-center">
        <p className="text-secondary/70 text-xs font-bold uppercase tracking-widest mb-3">Total Check-In</p>

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', bounce: 0.5, delay: 0.1 }}
          className="relative inline-block mb-4"
        >
          <span className="text-secondary font-black text-[80px] leading-none tabular-nums">{total}</span>
          <motion.span
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="absolute -right-10 bottom-4 text-white/60 text-xl font-bold"
          >
            ×
          </motion.span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="text-white text-lg font-bold mb-1"
        >
          Kali singgah di rest area tol!
        </motion.p>
        <p className="text-primary-300 text-sm mb-5">
          Kamu ngunjungi <span className="text-white font-bold">{visited.length}</span> rest area berbeda
        </p>

        {/* Bar chart */}
        {byMonth.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="bg-white/5 rounded-2xl p-4 mb-5 border border-white/10"
          >
            <p className="text-white/40 text-xs mb-3 text-left">Check-in per bulan</p>
            <ResponsiveContainer width="100%" height={90}>
              <BarChart data={byMonth} barSize={20}>
                <XAxis dataKey="month" tick={{ fill: '#818cf8', fontSize: 9 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ background: '#1e1b6b', border: 'none', borderRadius: 8, color: '#fff', fontSize: 11 }}
                  cursor={{ fill: 'rgba(255,200,64,0.08)' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {byMonth.map((_: any, i: number) => (
                    <Cell key={i} fill={i === byMonth.length - 1 ? '#ffc840' : '#3b5bbf'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Rest area chips */}
        <div className="flex flex-wrap justify-center gap-2">
          {visited.slice(0, 5).map((ra: any, i: number) => (
            <motion.span
              key={ra.id ?? i}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + i * 0.08 }}
              className="flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-3 py-1 text-xs text-white/80"
            >
              🏪 KM {ra.km}
            </motion.span>
          ))}
        </div>
      </div>
    </SlideWrapper>
  )
}

// ─── SLIDE 3: Favorite rest area ──────────────────────────────────────────
function SlideFavorite({ data }: { data: WrappedData; onNext: () => void; onPrev: () => void }) {
  const fav = data?.favoriteRestArea

  return (
    <SlideWrapper>
      <div className="text-center">
        <p className="text-secondary/70 text-xs font-bold uppercase tracking-widest mb-5">Rest Area Favorit Kamu</p>

        {fav ? (
          <>
            <motion.div
              initial={{ scale: 0, rotate: -15 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', bounce: 0.45, delay: 0.1 }}
              className="text-7xl mb-4 inline-block"
            >
              🏆
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
              className="bg-gradient-to-b from-white/15 to-white/5 border border-white/20 rounded-3xl p-6 mb-5 text-left"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">🏪</span>
                <div>
                  <p className="text-secondary font-black text-xl leading-tight">
                    {fav.name ?? 'Rest Area'}
                  </p>
                  <p className="text-primary-300 text-sm">KM {fav.km ?? '-'} • {fav.route ?? 'Jakarta–Cikampek'}</p>
                </div>
              </div>

              {/* Facilities */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {(fav.facilities ?? []).slice(0, 5).map((f: string) => (
                  <span key={f} className="bg-white/10 border border-white/15 text-white/70 text-xs px-2.5 py-1 rounded-full">{f}</span>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
              className="grid grid-cols-3 gap-3"
            >
              {[
                { emoji: '📍', label: 'Paling sering dikunjungi' },
                { emoji: '⭐', label: 'Favorit sepanjang rute' },
                { emoji: '💛', label: 'Tempat singgah andalan' },
              ].map((item, i) => (
                <div key={i} className="bg-white/5 rounded-xl p-2.5 border border-white/10">
                  <p className="text-xl mb-1">{item.emoji}</p>
                  <p className="text-white/60 text-[10px] leading-snug">{item.label}</p>
                </div>
              ))}
            </motion.div>
          </>
        ) : (
          <div className="bg-white/10 rounded-2xl p-8 text-white/50">
            <p className="text-4xl mb-3">🗺️</p>
            <p>Belum ada data favorit</p>
            <p className="text-sm mt-1">Mulai check-in dulu!</p>
          </div>
        )}
      </div>
    </SlideWrapper>
  )
}

// ─── SLIDE 4: Missions ────────────────────────────────────────────────────
function SlideMissions({ data }: { data: WrappedData; onNext: () => void; onPrev: () => void }) {
  const total = safeNumber(data?.totalMissions)

  const missionTypes = [
    { label: 'Check-In', emoji: '📍', pct: 45 },
    { label: 'Cek Tarif', emoji: '💰', pct: 20 },
    { label: 'CCTV', emoji: '📹', pct: 15 },
    { label: 'QR Scan', emoji: '📱', pct: 12 },
    { label: 'Lainnya', emoji: '⭐', pct: 8 },
  ]

  return (
    <SlideWrapper>
      <div className="text-center">
        <p className="text-secondary/70 text-xs font-bold uppercase tracking-widest mb-4">Misi Diselesaikan</p>

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', bounce: 0.5, delay: 0.1 }}
          className="relative inline-block mb-5"
        >
          <div className="w-28 h-28 rounded-full bg-gradient-to-br from-primary-700 to-primary-900 border-4 border-secondary/40 flex flex-col items-center justify-center shadow-xl shadow-primary-900/50 mx-auto">
            <span className="text-secondary font-black text-4xl leading-none">{total}</span>
            <span className="text-white/60 text-xs">misi</span>
          </div>
          {total > 0 && (
            <motion.div
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.4, type: 'spring' }}
              className="absolute -top-1 -right-1 bg-secondary text-primary-900 rounded-full w-7 h-7 flex items-center justify-center font-black text-sm"
            >
              ✓
            </motion.div>
          )}
        </motion.div>

        <p className="text-white font-bold text-lg mb-1">Mission accomplished!</p>
        <p className="text-primary-300 text-sm mb-5">Kamu rajin banget ngisi misi harian 💪</p>

        {/* Mission breakdown */}
        <div className="space-y-2">
          {missionTypes.map((m, i) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.08 }}
              className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5"
            >
              <span className="text-base w-5 text-center">{m.emoji}</span>
              <span className="text-white/70 text-xs flex-1 text-left">{m.label}</span>
              <div className="flex items-center gap-2">
                <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-secondary rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${m.pct}%` }}
                    transition={{ delay: 0.6 + i * 0.08, duration: 0.6 }}
                  />
                </div>
                <span className="text-white/40 text-xs w-7 text-right">{m.pct}%</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </SlideWrapper>
  )
}

// ─── SLIDE 5: Badges ──────────────────────────────────────────────────────
function SlideBadges({ data }: { data: WrappedData; onNext: () => void; onPrev: () => void }) {
  const badges = data?.badgesUnlocked ?? []

  return (
    <SlideWrapper>
      <div className="text-center">
        <p className="text-secondary/70 text-xs font-bold uppercase tracking-widest mb-4">Badge Collection</p>

        {badges.length === 0 ? (
          <div className="py-12">
            <p className="text-6xl mb-4">🔒</p>
            <p className="text-white/60 font-medium">Belum ada badge</p>
            <p className="text-white/40 text-sm mt-1">Check-in pertama kamu akan unlock badge!</p>
          </div>
        ) : (
          <>
            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-white text-3xl font-black mb-1"
            >
              {badges.length} Badge
            </motion.p>
            <p className="text-primary-300 text-sm mb-6">unlocked sepanjang perjalanan</p>

            <div className="grid grid-cols-3 gap-3 mb-5">
              {badges.map((badge: any, i: number) => (
                <motion.div
                  key={badge.id ?? i}
                  initial={{ scale: 0, rotate: Math.random() > 0.5 ? 10 : -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', bounce: 0.5, delay: 0.15 + i * 0.1 }}
                  className="relative"
                >
                  <div className={cn(
                    'w-full aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 bg-gradient-to-br shadow-lg',
                    getBadgeTierColor(badge.tier)
                  )}>
                    <span className="text-2xl">🏅</span>
                    <span className="text-white/80 text-[9px] font-bold px-1 text-center leading-tight">
                      {badge.name ?? 'Badge'}
                    </span>
                  </div>
                  {/* Tier glow */}
                  <div className={cn(
                    'absolute -inset-0.5 rounded-2xl blur opacity-30 -z-10 bg-gradient-to-br',
                    getBadgeTierColor(badge.tier)
                  )} />
                </motion.div>
              ))}
            </div>

            {/* Tier breakdown */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { tier: 'COMMON', label: 'Common', color: 'bg-gray-500/20 text-gray-300 border-gray-500/30' },
                { tier: 'RARE', label: 'Rare', color: 'bg-sky-500/20 text-sky-300 border-sky-500/30' },
                { tier: 'EPIC', label: 'Epic', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
                { tier: 'LEGENDARY', label: 'Legend', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
              ].map(t => {
                const count = badges.filter((b: any) => b.tier === t.tier).length
                return (
                  <div key={t.tier} className={cn('rounded-xl p-2 border text-center', t.color)}>
                    <p className="font-black text-base">{count}</p>
                    <p className="text-xs opacity-80">{t.label}</p>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </SlideWrapper>
  )
}

// ─── SLIDE 6: Points ──────────────────────────────────────────────────────
function SlidePoints({ data }: { data: WrappedData; onNext: () => void; onPrev: () => void }) {
  const total = safeNumber(data?.totalPoints)

  const TIER_THRESHOLDS = [
    { name: 'Explorer', min: 0, max: 500, color: '#6b7280' },
    { name: 'Traveler', min: 500, max: 2000, color: '#0ea5e9' },
    { name: 'Navigator', min: 2000, max: 5000, color: '#8b5cf6' },
    { name: 'Legend', min: 5000, max: 10000, color: '#f59e0b' },
  ]

  const currentTier = TIER_THRESHOLDS.slice().reverse().find(t => total >= t.min) ?? TIER_THRESHOLDS[0]
  const nextTier = TIER_THRESHOLDS[TIER_THRESHOLDS.indexOf(currentTier) + 1]
  const pct = nextTier
    ? Math.min(100, ((total - currentTier.min) / (nextTier.min - currentTier.min)) * 100)
    : 100

  return (
    <SlideWrapper>
      <div className="text-center">
        <p className="text-secondary/70 text-xs font-bold uppercase tracking-widest mb-5">Total Points Earned</p>

        {/* Big points number */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', bounce: 0.4, delay: 0.1 }}
          className="mb-5"
        >
          <div className="relative inline-block">
            <span className="text-secondary font-black text-7xl leading-none tabular-nums">
              {formatPoints(total)}
            </span>
            <motion.span
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="absolute -top-2 -right-8 text-2xl"
            >
              ⚡
            </motion.span>
          </div>
          <p className="text-white/50 text-sm mt-1">points total</p>
        </motion.div>

        {/* Tier progress */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-5 text-left"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-white/60 text-xs">Tier progress</span>
            <span className="font-bold text-sm" style={{ color: currentTier.color }}>{currentTier.name}</span>
          </div>

          {/* Tier track */}
          <div className="relative h-2.5 bg-white/10 rounded-full mb-2">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ background: `linear-gradient(90deg, ${currentTier.color}, ${nextTier?.color ?? currentTier.color})` }}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ delay: 0.6, duration: 1.2, ease: 'easeOut' }}
            />
          </div>

          <div className="flex justify-between">
            {TIER_THRESHOLDS.map((t, i) => (
              <div key={t.name} className="flex flex-col items-center gap-0.5">
                <div className="w-2 h-2 rounded-full border border-white/20"
                  style={{ background: total >= t.min ? t.color : 'transparent' }}
                />
                <span className="text-[9px] text-white/30">{t.name.slice(0, 3)}</span>
              </div>
            ))}
          </div>

          {nextTier && (
            <p className="text-white/40 text-xs mt-2 text-center">
              {formatPoints(nextTier.min - total)} pts lagi untuk jadi <span style={{ color: nextTier.color }}>{nextTier.name}</span>
            </p>
          )}
        </motion.div>

        {/* Breakdown grid */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-4 gap-2"
        >
          {[
            { label: 'Check-ins', value: safeNumber(data?.totalCheckins) * 50, emoji: '📍' },
            { label: 'Missions', value: safeNumber(data?.totalMissions) * 100, emoji: '🎯' },
            { label: 'Badges', value: safeNumber(data?.totalBadges) * 50, emoji: '🏅' },
            { label: 'Kupon', value: safeNumber(data?.totalRedemptions) * 25, emoji: '🎁' },
          ].map((item, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-3">
              <p className="text-base mb-1">{item.emoji}</p>
              <p className="text-secondary font-black text-sm">+{formatPoints(item.value)}</p>
              <p className="text-white/40 text-[10px]">{item.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </SlideWrapper>
  )
}

// ─── SLIDE 7: Share ───────────────────────────────────────────────────────
function SlideShare({ data }: { data: WrappedData }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    const lines = [
      `🛣️ Travoy Wrapped — ${data?.user?.name ?? 'Pejalan Tol'}`,
      '',
      `📍 ${safeNumber(data?.totalCheckins)} check-ins di rest area tol`,
      `⚡ ${formatPoints(data?.totalPoints)} pts terkumpul`,
      `🎯 ${safeNumber(data?.totalMissions)} misi diselesaikan`,
      `🏅 ${safeNumber(data?.totalBadges)} badge di-unlock`,
      `🎁 ${safeNumber(data?.totalRedemptions)} kupon/reward di-redeem`,
      `📘 ${safeNumber(data?.totalStamps)} passport stamp dikumpulkan`,
      data?.favoriteRestArea ? `🏆 Favorit: ${data.favoriteRestArea.name}` : '',
      '',
      '#UdahSampaiMana? #TravoyPitStopPassport #JasaMarga',
    ].filter(Boolean).join('\n')

    navigator.clipboard.writeText(lines).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    })
  }

  return (
    <SlideWrapper>
      <div>
        <p className="text-secondary/70 text-xs font-bold uppercase tracking-widest mb-4 text-center">Share Perjalananmu</p>

        {/* Share card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative bg-gradient-to-br from-primary-800 via-primary-700 to-[#1a1060] rounded-3xl p-6 mb-4 overflow-hidden border border-primary-500/30 shadow-2xl"
        >
          {/* Card background decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-secondary/5 -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-primary-600/20 translate-y-1/2 -translate-x-1/2" />

          {/* Card header */}
          <div className="flex items-center justify-between mb-5 relative">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-secondary/20 border border-secondary/30 flex items-center justify-center text-lg">
                🛣️
              </div>
              <div>
                <p className="text-white font-black text-sm">Travoy Passport</p>
                <p className="text-primary-300 text-xs">by Jasa Marga</p>
              </div>
            </div>
            <p className="text-secondary font-black text-sm">#UdahSampaiMana?</p>
          </div>

          {/* Name + tier */}
          <div className="mb-5 relative">
            <p className="text-white/60 text-xs">Atas nama</p>
            <p className="text-white font-black text-xl">{data?.user?.name ?? 'Pejalan Tol'}</p>
            <p className="text-secondary/80 text-xs font-bold mt-0.5">
              Tier {data?.user?.tier ?? 'EXPLORER'} • Level {safeNumber(data?.user?.level, 1)}
            </p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-2.5 relative">
            {[
              { emoji: '📍', value: safeNumber(data?.totalCheckins), label: 'Check-ins' },
              { emoji: '⚡', value: formatPoints(data?.totalPoints), label: 'Points' },
              { emoji: '🎯', value: safeNumber(data?.totalMissions), label: 'Misi Selesai' },
              { emoji: '🏅', value: safeNumber(data?.totalBadges), label: 'Badges' },
            ].map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                className="bg-white/10 border border-white/10 rounded-xl p-3"
              >
                <div className="flex items-center gap-2">
                  <span className="text-base">{s.emoji}</span>
                  <div>
                    <p className="text-secondary font-black text-lg leading-none">{s.value}</p>
                    <p className="text-white/50 text-[10px]">{s.label}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Favorite */}
          {data?.favoriteRestArea && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
              className="mt-3 flex items-center gap-2 bg-secondary/10 border border-secondary/20 rounded-xl px-3 py-2 relative"
            >
              <span className="text-base">🏆</span>
              <div>
                <p className="text-white/60 text-[10px]">Rest Area Favorit</p>
                <p className="text-secondary font-bold text-xs">{data.favoriteRestArea.name}</p>
              </div>
            </motion.div>
          )}

          {/* Footer */}
          <p className="text-primary-400/60 text-[10px] mt-4 text-center relative">
            #TravoyPitStopPassport · travoy.id · 2024
          </p>
        </motion.div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            onClick={handleCopy}
            className="flex-1 flex items-center justify-center gap-2 bg-secondary text-primary-900 font-black py-3.5 rounded-2xl text-sm shadow-lg shadow-secondary/30 transition-all"
          >
            {copied ? (
              <><span>✓</span> Tersalin!</>
            ) : (
              <><Share2 size={15} /> Copy & Share</>
            )}
          </motion.button>

          <Link href="/dashboard" className="flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-white font-bold py-3.5 px-4 rounded-2xl text-sm hover:bg-white/15 transition-all">
            <Repeat2 size={15} />
          </Link>
        </div>

        <p className="text-white/30 text-xs text-center mt-3">
          Bagikan ke story Instagram kamu! 📸
        </p>
      </div>
    </SlideWrapper>
  )
}
