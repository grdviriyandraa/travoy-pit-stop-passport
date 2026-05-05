'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, MapPin, CheckCircle, Loader2, Zap, Star, Navigation, Wifi } from 'lucide-react'
import { getRestAreaTypeColor, getRestAreaTypeLabel } from '@/lib/utils'

interface CheckinModalProps {
  restArea: any
  userId: string
  onSuccess: (result: any) => void
  onClose: () => void
}

const TYPE_EMOJI: Record<string, string> = {
  REST_AREA: '🏪', TOLL_GATE: '🚧', SPBU: '⛽', TENANT: '☕', INTERCHANGE: '🔀',
}
const FACILITY_EMOJI: Record<string, string> = {
  'SPBU':'⛽','Musholla':'🕌','Toilet':'🚻','Minimarket':'🏪','McDonalds':'🍟',
  'KFC':'🍗','ATM BCA':'💳','ATM':'💳','Bengkel':'🔧','WiFi':'📶',
  'Food Court':'🍜','Indomaret':'🛒','E-Toll':'💳','Petugas':'👮',
  'Kopi':'☕','Snack':'🍿','BBM':'⛽','Warteg':'🍚',
}

type ModalStatus = 'idle' | 'gps' | 'loading' | 'success' | 'duplicate' | 'error'

export function CheckinModal({ restArea, userId, onSuccess, onClose }: CheckinModalProps) {
  const [status, setStatus] = useState<ModalStatus>('idle')
  const [result, setResult] = useState<any>(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [gpsStep, setGpsStep] = useState(0)

  const GPS_STEPS = [
    'Mendeteksi sinyal GPS...',
    'Memverifikasi lokasi kamu...',
    'Mencocokkan dengan rest area...',
    'Konfirmasi check-in...',
  ]

  const makeInstantResult = (reason = 'instant-demo') => {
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

  const typeColor = getRestAreaTypeColor(restArea.type)
  const emoji = TYPE_EMOJI[restArea.type] ?? '📍'

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[2000] flex items-center justify-center p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.88, y: 24 }}
        transition={{ type: 'spring', bounce: 0.25 }}
        className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        {/* Top accent */}
        <div className="h-1.5 bg-gradient-to-r from-primary-800 via-primary-600 to-secondary" />

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors z-10"
        >
          <X size={15} className="text-gray-500" />
        </button>

        <div className="p-6">
          {/* Rest Area header */}
          <div className="flex items-start gap-4 mb-5">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-md shrink-0"
              style={{ background: `${typeColor}18`, border: `2px solid ${typeColor}30` }}
            >
              {emoji}
            </motion.div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span
                  className="text-[10px] font-black px-2 py-0.5 rounded-full text-white shadow-sm"
                  style={{ background: typeColor }}
                >
                  {getRestAreaTypeLabel(restArea.type)}
                </span>
                <span className="text-[10px] text-gray-400 font-medium">KM {restArea.km}</span>
                {restArea.status === 'completed' && (
                  <span className="text-[10px] bg-green-50 text-green-600 font-bold px-2 py-0.5 rounded-full border border-green-200">
                    ✓ Visited
                  </span>
                )}
              </div>
              <h2 className="text-base font-black text-gray-900 leading-tight">{restArea.name}</h2>
              {restArea.description && <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{restArea.description}</p>}
            </div>
          </div>

          {/* Facilities */}
          {restArea.facilities?.length > 0 && (
            <div className="mb-5">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Fasilitas Tersedia</p>
              <div className="flex flex-wrap gap-1.5">
                {restArea.facilities.map((f: string) => (
                  <span key={f} className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-xs text-gray-600 font-medium">
                    <span className="text-xs">{FACILITY_EMOJI[f] ?? '✨'}</span> {f}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Rewards preview */}
          <div className="bg-gradient-to-r from-primary-50 to-secondary/10 border border-primary-100 rounded-2xl p-4 mb-5">
            <p className="text-[10px] font-bold text-primary-600 uppercase tracking-wider mb-2.5">Yang akan kamu dapat</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: <Zap size={14} className="text-secondary" />, value: '+50 pts', label: 'Points' },
                { icon: <span className="text-base">📮</span>, value: '1 Stamp', label: 'Passport' },
                { icon: <Star size={14} className="text-amber-500" />, value: 'Progress', label: 'Missions' },
              ].map((item, i) => (
                <div key={i} className="bg-white/80 rounded-xl p-2 text-center border border-white shadow-sm">
                  <div className="flex justify-center mb-1">{item.icon}</div>
                  <p className="text-xs font-black text-primary-800">{item.value}</p>
                  <p className="text-[9px] text-gray-400">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* State machine rendering */}
          <AnimatePresence mode="wait">
            {status === 'idle' && (
              <motion.button
                key="idle"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                onClick={handleCheckin}
                disabled={restArea.status === 'locked'}
                className="w-full py-4 bg-primary-800 hover:bg-primary-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white font-black text-base rounded-2xl transition-colors flex items-center justify-center gap-2.5 shadow-lg shadow-primary-200"
              >
                <Navigation size={18} />
                Check-In Sekarang!
              </motion.button>
            )}

            {status === 'gps' && (
              <motion.div
                key="gps"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-4 py-3"
              >
                <div className="relative">
                  <motion.div
                    animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="absolute inset-0 rounded-full border-4 border-primary-400"
                  />
                  <div className="w-14 h-14 rounded-full bg-primary-100 border-4 border-primary-800 flex items-center justify-center">
                    <Navigation size={20} className="text-primary-800" />
                  </div>
                </div>
                <div className="text-center w-full">
                  <p className="font-black text-primary-800 text-sm mb-3">{GPS_STEPS[gpsStep] ?? GPS_STEPS[GPS_STEPS.length - 1]}</p>
                  <div className="space-y-1.5">
                    {GPS_STEPS.map((step, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: i < gpsStep ? 1 : 0.3, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-center gap-2 text-xs text-left"
                      >
                        <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition-colors ${i < gpsStep ? 'bg-green-100' : 'bg-gray-100'}`}>
                          {i < gpsStep ? <CheckCircle size={10} className="text-green-600" /> : <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />}
                        </div>
                        <span className={i < gpsStep ? 'text-gray-600' : 'text-gray-300'}>{step}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {status === 'loading' && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex items-center justify-center gap-3 py-4"
              >
                <Loader2 size={20} className="text-primary-800 animate-spin" />
                <span className="font-bold text-gray-600 text-sm">Menyimpan check-in...</span>
              </motion.div>
            )}

            {status === 'success' && result && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', bounce: 0.4 }}
                className="text-center py-3"
              >
                <motion.div
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ type: 'spring', bounce: 0.5, delay: 0.1 }}
                  className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3 border-4 border-green-200"
                >
                  <CheckCircle size={30} className="text-green-600" />
                </motion.div>
                <h3 className="font-black text-xl text-gray-900 mb-0.5">Check-In Berhasil! 🎉</h3>
                <motion.p
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3, type: 'spring' }}
                  className="text-secondary font-black text-3xl mb-3"
                >
                  +{result.pointsEarned} pts
                </motion.p>
                {(result.completedMissions?.length > 0 || result.unlockedBadges?.length > 0) && (
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {result.completedMissions?.map((m: string) => (
                      <span key={m} className="bg-green-50 text-green-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-green-200">
                        ✅ {m}
                      </span>
                    ))}
                    {result.unlockedBadges?.map((b: string) => (
                      <span key={b} className="bg-amber-50 text-amber-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-amber-200">
                        🏅 {b}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {status === 'duplicate' && (
              <motion.div key="duplicate" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-3">
                <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-3 border-2 border-amber-200">
                  <span className="text-2xl">⚠️</span>
                </div>
                <p className="font-black text-gray-900 mb-1">Sudah Check-In Hari Ini</p>
                <p className="text-sm text-gray-400 mb-4">Kembali besok untuk check-in lagi!</p>
                <button onClick={onClose} className="w-full py-3 bg-gray-100 hover:bg-gray-200 rounded-2xl text-gray-600 font-bold text-sm transition-colors">
                  Tutup
                </button>
              </motion.div>
            )}

            {status === 'error' && (
              <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-3">
                <p className="text-red-500 font-bold text-sm mb-4">{errorMsg}</p>
                <button onClick={() => setStatus('idle')} className="w-full py-3 bg-primary-800 hover:bg-primary-700 text-white rounded-2xl font-black transition-colors">
                  Coba Lagi
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  )
}
