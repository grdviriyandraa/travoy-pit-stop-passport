'use client'

import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { Trophy } from 'lucide-react'

interface BadgeUnlockToastProps {
  badges: string[]
  onDone: () => void
}

export function BadgeUnlockToast({ badges, onDone }: BadgeUnlockToastProps) {
  useEffect(() => {
    const t = setTimeout(onDone, 4000)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div className="fixed top-20 right-4 z-[3000] flex flex-col gap-2 pointer-events-none">
      {badges.map((badge, i) => (
        <motion.div
          key={badge}
          initial={{ opacity: 0, x: 80, scale: 0.8 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 80, scale: 0.8 }}
          transition={{ delay: i * 0.15, type: 'spring', bounce: 0.4 }}
          className="bg-gradient-to-r from-amber-500 to-yellow-400 text-primary-900 rounded-2xl px-4 py-3 shadow-2xl flex items-center gap-3"
        >
          <div className="w-10 h-10 bg-white/30 rounded-xl flex items-center justify-center text-xl shrink-0">
            🏅
          </div>
          <div>
            <p className="font-black text-sm">Badge Unlocked!</p>
            <p className="font-bold text-xs opacity-80">{badge}</p>
          </div>
          <Trophy size={16} className="ml-1 opacity-70 shrink-0" />
        </motion.div>
      ))}
    </div>
  )
}
