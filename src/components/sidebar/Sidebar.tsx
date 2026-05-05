'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Clock, Zap, TrendingUp, Star, ChevronRight } from 'lucide-react'
import { cn, formatPoints, getUserTierLabel, getUserTierColor, formatRelativeTime } from '@/lib/utils'
import Link from 'next/link'

interface SidebarProps {
  user: any
  stats: any
  activePanel: 'missions' | 'passport' | 'badges' | 'rewards'
  onPanelChange: (panel: 'missions' | 'passport' | 'badges' | 'rewards') => void
}

const NAV_ITEMS = [
  { panel: 'missions' as const, emoji: '🎯', label: 'Daily Missions', sublabel: 'Selesaikan & dapat poin' },
  { panel: 'passport' as const, emoji: '📘', label: 'Pit Stop Passport', sublabel: 'Koleksi stamp rest area' },
  { panel: 'badges' as const, emoji: '🏅', label: 'Badge Collection', sublabel: 'Lihat badge yang didapat' },
  { panel: 'rewards' as const, emoji: '🎁', label: 'Reward Store', sublabel: 'Tukarkan poin kamu' },
]

export function Sidebar({ user, stats, activePanel, onPanelChange }: SidebarProps) {
  const recentCheckins = stats?.recentCheckins?.slice(0, 4) ?? []
  const level = user?.level ?? 1
  const xpPct = ((user?.currentPoints ?? 0) % 200) / 200 * 100
  const xpNeeded = 200 - ((user?.currentPoints ?? 0) % 200)

  return (
    <aside className="w-[240px] shrink-0 bg-white border-r border-gray-100 flex flex-col overflow-hidden">
      {/* User card */}
      <div className="p-4 bg-gradient-to-br from-primary-50 via-white to-white border-b border-gray-100">
        <div className="flex items-center gap-3 mb-3">
          <div className="relative">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary-700 to-primary-900 border-2 border-secondary flex items-center justify-center text-white font-black text-base shadow-md">
              {(user?.name ?? 'U').charAt(0).toUpperCase()}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white" />
          </div>
          <div className="min-w-0">
            <p className="font-black text-sm text-gray-900 truncate">{user?.name ?? 'User'}</p>
            <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full', getUserTierColor(user?.tier))}>
              {getUserTierLabel(user?.tier)}
            </span>
          </div>
        </div>

        {/* Points card */}
        <div className="bg-primary-800 rounded-2xl p-3 text-white shadow-lg shadow-primary-200">
          <div className="flex items-start justify-between mb-2">
            <div>
              <p className="text-primary-300 text-[10px] uppercase tracking-wider mb-0.5">Points Tersedia</p>
              <div className="flex items-baseline gap-1">
                <span className="text-secondary font-black text-2xl leading-none">{formatPoints(user?.currentPoints)}</span>
                <span className="text-primary-300 text-xs">pts</span>
              </div>
            </div>
            <div className="bg-primary-700/60 rounded-xl px-2 py-1 text-center">
              <p className="text-secondary font-black text-sm leading-none">Lv.{level}</p>
              <p className="text-primary-400 text-[9px]">level</p>
            </div>
          </div>

          {/* XP Bar */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] text-primary-400">XP progress</span>
              <span className="text-[10px] text-primary-300">{xpNeeded} pts → Lv.{level + 1}</span>
            </div>
            <div className="h-2 bg-primary-700 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-secondary to-yellow-300 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${xpPct}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-3 border-b border-gray-100">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 px-1">Panel</p>
        <div className="space-y-1">
          {NAV_ITEMS.map(item => {
            const isActive = activePanel === item.panel
            return (
              <motion.button
                key={item.panel}
                onClick={() => onPanelChange(item.panel)}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all',
                  isActive
                    ? 'bg-primary-800 text-white shadow-md shadow-primary-200'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-primary-800'
                )}
              >
                <span className="text-base shrink-0">{item.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold leading-none truncate">{item.label}</p>
                  <p className={cn('text-[10px] mt-0.5 truncate', isActive ? 'text-primary-200' : 'text-gray-400')}>
                    {item.sublabel}
                  </p>
                </div>
                {isActive && <ChevronRight size={12} className="text-secondary shrink-0" />}
              </motion.button>
            )
          })}
        </div>

        {/* Extra links */}
        <div className="mt-2 pt-2 border-t border-gray-100 space-y-0.5">
          <SidebarLink href="/wrapped" emoji="🌟" label="Travoy Wrapped" />
          <SidebarLink href="/admin" emoji="⚙️" label="Admin Panel" />
        </div>
      </nav>

      {/* Quick stats */}
      <div className="p-3 border-b border-gray-100">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 px-1 flex items-center gap-1">
          <TrendingUp size={10} /> Statistik
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          <StatBox emoji="📍" value={stats?.checkinCount ?? 0} label="Check-ins" bg="bg-blue-50" text="text-blue-700" />
          <StatBox emoji="✅" value={stats?.missionCount ?? 0} label="Misi" bg="bg-green-50" text="text-green-700" />
          <StatBox emoji="🏅" value={stats?.badgeCount ?? 0} label="Badge" bg="bg-amber-50" text="text-amber-700" />
          <StatBox emoji="📮" value={stats?.stampCount ?? 0} label="Stamp" bg="bg-pink-50" text="text-pink-700" />
        </div>
      </div>

      {/* Recent activity */}
      <div className="flex-1 overflow-y-auto p-3">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 px-1 flex items-center gap-1">
          <Clock size={10} /> Aktivitas Terbaru
        </p>

        {recentCheckins.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-2xl mb-2">🗺️</p>
            <p className="text-xs text-gray-400 font-medium">Belum ada aktivitas</p>
            <p className="text-[10px] text-gray-300 mt-0.5">Klik marker di peta untuk check-in!</p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {recentCheckins.map((ci: any, i: number) => (
              <motion.div
                key={ci.id ?? i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-start gap-2 p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors group"
              >
                <div className="w-6 h-6 rounded-lg bg-primary-100 flex items-center justify-center text-xs shrink-0 group-hover:bg-primary-200 transition-colors">
                  🏪
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-gray-700 truncate leading-tight">{ci.restArea?.name ?? 'Rest Area'}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-1">
                    <Zap size={8} className="text-secondary" />
                    <span className="text-secondary font-bold">+{ci.pointsEarned ?? 50}</span>
                    <span>•</span>
                    <span>{formatRelativeTime(ci.createdAt)}</span>
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Tagline footer */}
      <div className="p-3 border-t border-gray-100">
        <div className="bg-gradient-to-r from-primary-50 to-secondary/10 rounded-xl p-2.5 text-center">
          <p className="text-xs font-black text-primary-800">#UdahSampaiMana?</p>
          <p className="text-[10px] text-gray-400 mt-0.5">Kumpulkan pit stop · tukarkan reward</p>
        </div>
      </div>
    </aside>
  )
}

function StatBox({ emoji, value, label, bg, text }: { emoji: string, value: number, label: string, bg: string, text: string }) {
  return (
    <div className={cn('rounded-xl p-2 text-center', bg)}>
      <p className="text-base">{emoji}</p>
      <p className={cn('text-base font-black', text)}>{value}</p>
      <p className={cn('text-[10px] font-medium', text, 'opacity-70')}>{label}</p>
    </div>
  )
}

function SidebarLink({ href, emoji, label }: { href: string, emoji: string, label: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-gray-500 hover:bg-gray-50 hover:text-primary-800 transition-all">
      <span className="text-sm">{emoji}</span>
      {label}
    </Link>
  )
}
