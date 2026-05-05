'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Zap, Settings, ChevronDown, Sparkles, RefreshCw } from 'lucide-react'
import { getUserTierColor, getUserTierLabel, formatPoints } from '@/lib/utils'
import Link from 'next/link'
import { useState } from 'react'
import { UserSwitcher } from './UserSwitcher'

interface TopBarProps {
  user: any
  stats: any
  userId: string
  onUserSwitch: (id: string) => void
  refreshing?: boolean
}

export function TopBar({ user, stats, userId, onUserSwitch, refreshing }: TopBarProps) {
  const [routeOpen, setRouteOpen] = useState(false)

  // Skeleton while data loads
  if (!user) return (
    <header className="h-[60px] bg-primary-800 flex items-center px-4 gap-3 shrink-0">
      {/* Logo placeholder */}
      <div className="flex items-center gap-2 w-[236px] shrink-0">
        <div className="w-8 h-8 rounded-xl bg-secondary/30 animate-pulse" />
        <div className="space-y-1.5">
          <div className="w-28 h-3 bg-primary-700 rounded animate-pulse" />
          <div className="w-20 h-2 bg-primary-700/60 rounded animate-pulse" />
        </div>
      </div>
      {/* Right placeholder */}
      <div className="ml-auto flex items-center gap-3">
        {/* UserSwitcher still works even without user data */}
        <UserSwitcher currentUserId={userId} onSwitch={onUserSwitch} />
        <div className="w-20 h-8 bg-primary-700 rounded-xl animate-pulse" />
        <div className="w-8 h-8 rounded-full bg-primary-700 animate-pulse" />
      </div>
    </header>
  )

  const xpInLevel = (user.currentPoints ?? 0) % 200
  const xpPct     = (xpInLevel / 200) * 100

  return (
    <header className="h-[60px] bg-primary-800 flex items-center px-4 gap-3 shrink-0 z-50 shadow-lg shadow-primary-900/30">

      {/* ── Logo ────────────────────────────────────── */}
      <div className="flex items-center gap-2 w-[236px] shrink-0">
        <motion.div
          whileHover={{ rotate: [0,-10,10,0] }}
          transition={{ duration: 0.4 }}
          className="w-8 h-8 rounded-xl bg-secondary flex items-center justify-center shadow-md shadow-secondary/30 shrink-0"
        >
          <span className="text-sm">🛣️</span>
        </motion.div>
        <div>
          <p className="text-white font-black text-sm leading-none tracking-tight">Pit Stop Passport</p>
          <p className="text-primary-300 text-[10px] leading-none mt-0.5">by Travoy × Jasa Marga</p>
        </div>
      </div>

      {/* ── Route selector ──────────────────────────── */}
      <div className="relative">
        <button
          onClick={() => setRouteOpen(o => !o)}
          className="flex items-center gap-2 bg-primary-700/60 hover:bg-primary-700 border border-primary-600/50 rounded-xl px-3 py-1.5 transition-colors"
        >
          <MapPin size={12} className="text-secondary" />
          <span className="text-white text-xs font-bold">Jakarta → Cikampek</span>
          <ChevronDown size={11} className={`text-primary-300 transition-transform duration-200 ${routeOpen ? 'rotate-180' : ''}`} />
        </button>
        <AnimatePresence>
          {routeOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setRouteOpen(false)} />
              <motion.div
                initial={{ opacity:0, y:-6, scale:0.97 }}
                animate={{ opacity:1, y:0,  scale:1   }}
                exit={{   opacity:0, y:-6, scale:0.97 }}
                transition={{ duration:0.15 }}
                className="absolute top-full mt-1 left-0 bg-primary-700 border border-primary-600 rounded-xl py-1 shadow-xl min-w-[190px] z-50"
              >
                {['Jakarta → Cikampek','Jakarta → Merak','Jakarta → Bandung'].map((r,i) => (
                  <button key={r} onClick={() => setRouteOpen(false)}
                    className={`w-full text-left px-3 py-2 text-xs font-medium transition-colors hover:bg-primary-600 ${i===0 ? 'text-secondary' : 'text-white/70 hover:text-white'}`}
                  >
                    {i===0 ? '✓ ' : ''}{r}
                  </button>
                ))}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* ── Center stats ────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center gap-4">
        <TopStat emoji="📍" value={stats?.checkinCount ?? 0} label="Check-ins" />
        <Bar />
        <TopStat emoji="🎯" value={stats?.missionCount ?? 0} label="Misi" />
        <Bar />
        <TopStat emoji="🏅" value={stats?.badgeCount ?? 0}   label="Badges" />
        <Bar />
        <TopStat emoji="📮" value={stats?.stampCount ?? 0}   label="Stamps" />
      </div>

      {/* ── Right cluster ────────────────────────────── */}
      <div className="flex items-center gap-2">

        {/* ★ USER SWITCHER — klik nama user untuk switch ★ */}
        <UserSwitcher currentUserId={userId} onSwitch={onUserSwitch} />

        {/* Refreshing indicator */}
        <AnimatePresence>
          {refreshing && (
            <motion.div initial={{opacity:0,scale:0.8}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:0.8}}>
              <RefreshCw size={13} className="text-secondary animate-spin" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Points */}
        <div className="bg-primary-700/60 border border-primary-600/50 rounded-xl px-3 py-1.5">
          <div className="flex items-center gap-1.5">
            <Zap size={12} className="text-secondary" />
            <motion.span
              key={user.currentPoints}
              initial={{ scale:1.2, color:'#ffc840' }}
              animate={{ scale:1,   color:'#ffffff' }}
              transition={{ duration:0.4 }}
              className="text-white font-black text-sm leading-none tabular-nums"
            >
              {formatPoints(user.currentPoints)}
            </motion.span>
            <span className="text-primary-300 text-[10px]">pts</span>
          </div>
          {/* XP bar */}
          <div className="flex items-center gap-1 mt-1">
            <span className="text-[9px] text-primary-400">Lv.{user.level ?? 1}</span>
            <div className="w-14 h-1 bg-primary-600 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-secondary rounded-full"
                initial={{ width:0 }}
                animate={{ width:`${xpPct}%` }}
                transition={{ duration:1, ease:'easeOut' }}
              />
            </div>
            <span className="text-[9px] text-primary-400">{(user.level ?? 1)+1}</span>
          </div>
        </div>

        {/* Tier */}
        <div className={`px-2 py-1 rounded-full text-[10px] font-black border border-current/20 ${getUserTierColor(user.tier)}`}>
          {getUserTierLabel(user.tier)}
        </div>

        {/* Avatar */}
        <div className="relative cursor-default">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-secondary to-amber-500 border-2 border-secondary flex items-center justify-center text-primary-900 font-black text-sm shadow-md">
            {(user.name ?? 'U').charAt(0).toUpperCase()}
          </div>
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-primary-800" />
        </div>

        {/* Nav icons */}
        <nav className="flex items-center gap-0.5 border-l border-primary-700 pl-2 ml-0.5">
          <NavIcon href="/passport"  title="Digital Passport">📘</NavIcon>
          <NavIcon href="/wrapped"   title="Travoy Wrapped"><Sparkles size={13} className="text-secondary" /></NavIcon>
          <NavIcon href="/admin"     title="Admin Panel"><Settings size={13} className="text-primary-300" /></NavIcon>
        </nav>
      </div>
    </header>
  )
}

function Bar() {
  return <div className="w-px h-4 bg-primary-700 shrink-0" />
}

function TopStat({ emoji, value, label }: { emoji: string; value: number; label: string }) {
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <span className="text-sm">{emoji}</span>
      <div className="flex items-baseline gap-1">
        <motion.span
          key={value}
          initial={{ scale:1.3, color:'#ffc840' }}
          animate={{ scale:1,   color:'#ffffff' }}
          transition={{ duration:0.35 }}
          className="text-white font-black text-sm tabular-nums"
        >
          {value}
        </motion.span>
        <span className="text-primary-400 text-[10px]">{label}</span>
      </div>
    </div>
  )
}

function NavIcon({ href, title, children }: { href:string; title:string; children:React.ReactNode }) {
  return (
    <Link href={href} title={title}
      className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-primary-700 transition-colors text-sm"
    >
      {children}
    </Link>
  )
}
