'use client'

import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { Zap } from 'lucide-react'

interface PointsPopupProps {
  points: number
  onDone: () => void
}

export function PointsPopup({ points, onDone }: PointsPopupProps) {
  useEffect(() => {
    const t = setTimeout(onDone, 2000)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div className="fixed inset-0 z-[3000] pointer-events-none flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.5, y: 0 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.3, 1.1, 0.9], y: [0, -20, -50, -80] }}
        transition={{ duration: 2, times: [0, 0.2, 0.6, 1] }}
        className="flex flex-col items-center gap-2"
      >
        <div className="bg-secondary rounded-2xl px-6 py-4 shadow-2xl border-4 border-primary-800 text-center">
          <div className="text-4xl mb-1">🎉</div>
          <div className="flex items-center gap-2">
            <Zap size={20} className="text-primary-800" />
            <span className="text-3xl font-black text-primary-800">+{points}</span>
            <span className="text-lg font-bold text-primary-700">pts!</span>
          </div>
          <p className="text-xs font-bold text-primary-800 mt-1">Check-in berhasil!</p>
        </div>
      </motion.div>
    </div>
  )
}
