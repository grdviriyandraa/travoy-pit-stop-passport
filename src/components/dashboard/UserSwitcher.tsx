'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Users, Check } from 'lucide-react'
import { cn, getUserTierColor, getUserTierLabel, formatPoints } from '@/lib/utils'

const DEMO_USERS = [
  {
    id:    'user-gerard',
    name:  'Gerard',
    initial: 'G',
    tier:  'TRAVELER',
    pts:   1450,
    level: 10,
    emoji: '🧑‍💻',
    checkins: 6,
    badges: 3,
    desc:  'Active traveler',
    avatarColor: 'from-blue-500 to-primary-700',
  },
  {
    id:    'user-angelin',
    name:  'Angelin',
    initial: 'A',
    tier:  'NAVIGATOR',
    pts:   2100,
    level: 22,
    emoji: '👩‍✈️',
    checkins: 8,
    badges: 6,
    desc:  'High-level navigator',
    avatarColor: 'from-purple-500 to-pink-600',
  },
  {
    id:    'user-tony',
    name:  'Tony',
    initial: 'T',
    tier:  'EXPLORER',
    pts:   620,
    level: 4,
    emoji: '🧑‍🚀',
    checkins: 2,
    badges: 1,
    desc:  'Newcomer explorer',
    avatarColor: 'from-green-500 to-teal-600',
  },
]

interface UserSwitcherProps {
  currentUserId: string
  onSwitch: (userId: string) => void
}

export function UserSwitcher({ currentUserId, onSwitch }: UserSwitcherProps) {
  const [open, setOpen] = useState(false)
  const current = DEMO_USERS.find(u => u.id === currentUserId) ?? DEMO_USERS[0]

  return (
    <div className="relative">
      {/* Trigger button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => setOpen(o => !o)}
        className={cn(
          'flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all',
          open
            ? 'bg-primary-600 border-primary-500'
            : 'bg-primary-700/60 hover:bg-primary-700 border-primary-600/50'
        )}
      >
        {/* Mini avatar */}
        <div className={cn(
          'w-5 h-5 rounded-full flex items-center justify-center text-white font-black text-[10px] bg-gradient-to-br shrink-0',
          current.avatarColor
        )}>
          {current.initial}
        </div>
        <span className="text-white text-xs font-bold">{current.name}</span>
        <div className={cn(
          'text-[9px] font-black px-1.5 py-0.5 rounded-full shrink-0',
          getUserTierColor(current.tier as any)
        )}>
          {current.tier.slice(0, 3)}
        </div>
        <ChevronDown
          size={11}
          className={cn('text-primary-300 transition-transform duration-200 shrink-0', open && 'rotate-180')}
        />
      </motion.button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <div className="fixed inset-0 z-[99]" onClick={() => setOpen(false)} />

            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0,  scale: 1    }}
              exit={{   opacity: 0, y: -8, scale: 0.95  }}
              transition={{ duration: 0.18, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="absolute top-full mt-2 right-0 z-[100] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden"
              style={{ minWidth: 260 }}
            >
              {/* Header */}
              <div className="flex items-center gap-2 px-4 py-3 bg-primary-50 border-b border-primary-100">
                <Users size={13} className="text-primary-600" />
                <p className="text-xs font-black text-primary-800 uppercase tracking-wider">Demo Users</p>
                <span className="ml-auto text-[10px] text-primary-400">Klik untuk switch</span>
              </div>

              {/* User list */}
              <div className="py-1.5">
                {DEMO_USERS.map((user, i) => {
                  const isActive = user.id === currentUserId
                  return (
                    <motion.button
                      key={user.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                      onClick={() => { onSwitch(user.id); setOpen(false) }}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-3 text-left transition-all',
                        isActive
                          ? 'bg-primary-50 border-l-4 border-primary-800'
                          : 'hover:bg-gray-50 border-l-4 border-transparent'
                      )}
                    >
                      {/* Avatar */}
                      <div className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-base bg-gradient-to-br shrink-0 shadow-sm',
                        user.avatarColor
                      )}>
                        {user.initial}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={cn('text-sm font-black', isActive ? 'text-primary-800' : 'text-gray-900')}>
                            {user.name}
                          </span>
                          {isActive && (
                            <span className="text-[9px] bg-primary-800 text-white px-2 py-0.5 rounded-full font-bold">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-gray-400 mt-0.5">{user.desc} · Lv.{user.level}</p>

                        {/* Mini stats row */}
                        <div className="flex items-center gap-2 mt-1">
                          <span className={cn(
                            'text-[9px] font-black px-1.5 py-0.5 rounded-full',
                            getUserTierColor(user.tier as any)
                          )}>
                            {getUserTierLabel(user.tier as any)}
                          </span>
                          <span className="text-[10px] text-amber-600 font-black">⚡ {user.pts.toLocaleString()} pts</span>
                          <span className="text-[10px] text-gray-400">📍 {user.checkins}</span>
                          <span className="text-[10px] text-gray-400">🏅 {user.badges}</span>
                        </div>
                      </div>

                      {/* Checkmark */}
                      {isActive && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-6 h-6 bg-primary-800 rounded-full flex items-center justify-center shrink-0"
                        >
                          <Check size={12} className="text-white" />
                        </motion.div>
                      )}
                    </motion.button>
                  )
                })}
              </div>

              {/* Footer hint */}
              <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-100">
                <p className="text-[10px] text-gray-400 text-center">
                  💡 Data dashboard & rute berubah sesuai user yang dipilih
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
