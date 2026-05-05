'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, Lock, MapPin, Navigation, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

type StopType = 'REST_AREA' | 'TOLL_GATE' | 'SPBU' | 'TENANT' | 'INTERCHANGE'
type StopStatus = 'locked' | 'available' | 'visited' | 'completed'

interface Stop {
  id: string
  name: string
  km: number
  type: StopType
  status: StopStatus
  facilities: string[]
  description?: string
  checkinCount?: number
  pointsEarned?: number
  isUserHere?: boolean
  mapX?: number
  mapY?: number
}

interface RouteMapProps {
  restAreas: any[]
  onStopClick: (stop: any) => void
  userLocation?: string
}

const TYPE_CONFIG: Record<StopType, { emoji: string; color: string; bg: string; label: string }> = {
  REST_AREA: { emoji: '🏪', color: '#0e2cba', bg: '#e8ecfb', label: 'Rest Area' },
  TOLL_GATE: { emoji: '🚧', color: '#dc2626', bg: '#fee2e2', label: 'Gerbang Tol' },
  SPBU: { emoji: '⛽', color: '#16a34a', bg: '#dcfce7', label: 'SPBU' },
  TENANT: { emoji: '☕', color: '#d97706', bg: '#fef3c7', label: 'Tenant' },
  INTERCHANGE: { emoji: '🔀', color: '#7c3aed', bg: '#ede9fe', label: 'Interchange' },
}

const STATUS_CONFIG: Record<StopStatus, { ring: string; fill: string; text: string; label: string; legend: string }> = {
  completed: { ring: '#22c55e', fill: '#f0fdf4', text: '#15803d', label: 'Completed', legend: 'Selesai' },
  visited: { ring: '#0ea5e9', fill: '#e0f2fe', text: '#0369a1', label: 'Visited', legend: 'Dikunjungi' },
  available: { ring: '#2563eb', fill: '#eff6ff', text: '#1d4ed8', label: 'Available', legend: 'Tersedia' },
  locked: { ring: '#d1d5db', fill: '#f9fafb', text: '#9ca3af', label: 'Locked', legend: 'Terkunci' },
}

const FACILITY_EMOJI: Record<string, string> = {
  SPBU: '⛽', Musholla: '🕌', Toilet: '🚻', Minimarket: '🏪', McDonalds: '🍟', KFC: '🍗',
  'ATM BCA': '💳', ATM: '💳', 'ATM BRI': '💳', 'ATM BNI': '💳', Bengkel: '🔧', WiFi: '📶',
  'Food Court': '🍜', Indomaret: '🛒', 'E-Toll': '💳', Petugas: '👮', Kopi: '☕', Snack: '🍿',
  BBM: '⛽', Warteg: '🍚', 'Kopi Kenangan': '☕', 'Charging Station': '🔌', GTO: '💳',
  'Pertamax Turbo': '⛽', 'Rambu Arah': '🪧', 'Drive Thru': '🚗', McFlurry: '🍦', Charging: '🔌',
}

const FALLBACK_STOPS: Stop[] = [
  { id: 'ra-01', name: 'Gerbang Tol Cawang', km: 0, type: 'TOLL_GATE', status: 'completed', facilities: ['E-Toll', 'Petugas', 'GTO'], description: 'Gerbang masuk utama tol Jakarta arah timur', checkinCount: 1, pointsEarned: 50, mapX: 6, mapY: 61 },
  { id: 'ra-02', name: 'Rest Area KM 19 Cikarang', km: 19, type: 'REST_AREA', status: 'completed', facilities: ['SPBU', 'Musholla', 'Toilet', 'Minimarket', 'Food Court', 'ATM'], description: 'Rest area pertama arah Cikampek', checkinCount: 1, pointsEarned: 50, mapX: 18.5, mapY: 52 },
  { id: 'ra-12', name: 'Gerbang Tol Cikarang Barat', km: 28, type: 'TOLL_GATE', status: 'completed', facilities: ['E-Toll', 'Petugas'], description: 'Gerbang tol Cikarang Barat arah timur', checkinCount: 1, pointsEarned: 50, mapX: 31, mapY: 45 },
  { id: 'ra-03', name: 'SPBU KM 34 Bekasi Timur', km: 34, type: 'SPBU', status: 'completed', facilities: ['BBM', 'ATM BRI', 'Toilet', 'Minimarket'], description: 'SPBU lengkap di KM 34', checkinCount: 1, pointsEarned: 50, mapX: 45, mapY: 39 },
  { id: 'ra-10', name: 'SPBU KM 50 Karawang Barat', km: 50, type: 'SPBU', status: 'available', facilities: ['BBM', 'Pertamax Turbo', 'Toilet', 'ATM'], description: 'SPBU premium sebelum Rest Area KM 57', mapX: 57.5, mapY: 38 },
  { id: 'ra-04', name: 'Rest Area KM 57 Karawang Barat', km: 57, type: 'REST_AREA', status: 'available', facilities: ['SPBU', 'Musholla', 'Toilet', 'McDonalds', 'KFC', 'Indomaret', 'ATM BCA', 'Bengkel', 'Kopi Kenangan'], description: 'Rest area terlengkap dan terfavorit di rute Jakarta-Cikampek', checkinCount: 2, pointsEarned: 100, isUserHere: true, mapX: 71, mapY: 36 },
  { id: 'ra-05', name: 'Simpang Susun Karawang Timur', km: 66, type: 'INTERCHANGE', status: 'locked', facilities: ['E-Toll', 'Rambu Arah'], description: 'Interchange menuju Karawang Kota dan Purwakarta', mapX: 82.5, mapY: 32 },
  { id: 'ra-06', name: 'Rest Area KM 72 Karawang Timur', km: 72, type: 'REST_AREA', status: 'locked', facilities: ['SPBU', 'Musholla', 'Toilet', 'Warteg', 'Minimarket', 'ATM'], description: 'Rest area sederhana KM 72', mapX: 91, mapY: 28 },
]

function fallbackPosition(stop: Stop, idx: number, total: number) {
  if (stop.mapX && stop.mapY) return { x: stop.mapX, y: stop.mapY }

  // Keep every marker on the same toll-road curve by positioning from KM,
  // not from array index. This prevents the road and icons from drifting apart
  // when Supabase returns a different number/order of rest areas.
  const maxKm = 88
  const kmRatio = Math.max(0, Math.min(1, (stop.km ?? 0) / maxKm))
  const x = 6 + kmRatio * 88
  const y = 61 - kmRatio * 34 - Math.sin(kmRatio * Math.PI * 1.35) * 7

  // Small offset for duplicate-KM tenant markers so they stay clickable.
  const duplicateOffset = idx > 0 && total > 1 ? (idx % 3) * 1.8 : 0
  return { x, y: Math.max(24, Math.min(68, y + duplicateOffset)) }
}

function toSvgPoint(stop: Stop) {
  return {
    x: ((stop.mapX ?? 0) / 100) * 1100,
    y: ((stop.mapY ?? 0) / 100) * 430,
  }
}

function makeRoutePath(stops: Stop[]) {
  if (!stops.length) return ''
  const pts = stops.map(toSvgPoint)
  return pts.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ')
}

function makeSegmentPath(a: Stop, b: Stop) {
  const p1 = toSvgPoint(a)
  const p2 = toSvgPoint(b)
  return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} L ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
}

function isPassed(stop: Stop) {
  return stop.status === 'completed' || stop.status === 'visited' || stop.isUserHere
}

function normalizeStop(ra: any, idx: number, total: number, userLocation?: string): Stop {
  const rawStatus = (ra.status ?? 'available') as StopStatus
  const status: StopStatus = rawStatus === 'locked' || rawStatus === 'available' || rawStatus === 'visited' || rawStatus === 'completed' ? rawStatus : 'available'
  const pos = fallbackPosition(ra, idx, total)
  return {
    ...ra,
    status,
    facilities: Array.isArray(ra.facilities) ? ra.facilities : [],
    isUserHere: ra.id === userLocation || ra.isUserHere || (!userLocation && ra.id === 'ra-04'),
    pointsEarned: ra.pointsEarned ?? (ra.checkinCount ? ra.checkinCount * 50 : 0),
    mapX: pos.x,
    mapY: pos.y,
  }
}

function shortName(name: string) {
  return name
    .replace('Rest Area ', '')
    .replace('Gerbang Tol ', '')
    .replace('Simpang Susun ', '')
    .replace(' Karawang Barat', '')
    .replace(' Karawang Timur', '')
    .replace(' Bekasi Timur', '')
    .split(' ')
    .slice(0, 3)
    .join(' ')
}

function StopPopup({ stop, onCheckin, onClose }: { stop: Stop; onCheckin: (stop: Stop) => void; onClose: () => void }) {
  const type = TYPE_CONFIG[stop.type] ?? TYPE_CONFIG.REST_AREA
  const status = STATUS_CONFIG[stop.status] ?? STATUS_CONFIG.available

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 8 }}
      transition={{ type: 'spring', bounce: 0.25, duration: 0.28 }}
      className="absolute left-1/2 bottom-[calc(100%+14px)] z-50 w-72 -translate-x-1/2 rounded-2xl border border-gray-200 bg-white p-4 shadow-2xl"
    >
      <div className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b border-r border-gray-200 bg-white" />
      <div className="mb-3 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl" style={{ background: type.bg, border: `2px solid ${type.color}30` }}>
          {type.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full px-2 py-0.5 text-[10px] font-black text-white" style={{ background: type.color }}>{type.label}</span>
            <span className="text-[10px] font-medium text-gray-400">KM {stop.km}</span>
          </div>
          <p className="mt-0.5 text-sm font-black leading-tight text-gray-900">{stop.name}</p>
          {stop.description && <p className="mt-0.5 text-[10px] leading-relaxed text-gray-500">{stop.description}</p>}
        </div>
        <button onClick={onClose} className="shrink-0 text-lg leading-none text-gray-300 transition-colors hover:text-gray-500">×</button>
      </div>

      {stop.facilities.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {stop.facilities.map((facility) => (
            <span key={facility} className="rounded-lg border border-gray-200 bg-gray-50 px-2 py-0.5 text-[10px] font-medium text-gray-600">
              {FACILITY_EMOJI[facility] ?? '✨'} {facility}
            </span>
          ))}
        </div>
      )}

      <div className="mb-3 flex items-center justify-between rounded-xl px-3 py-2" style={{ background: status.fill }}>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: status.ring }} />
          <span className="text-[11px] font-bold" style={{ color: status.text }}>{status.label}</span>
          {!!stop.checkinCount && stop.checkinCount > 0 && <span className="text-[10px] text-gray-400">· {stop.checkinCount}× check-in</span>}
        </div>
        {(stop.status === 'completed' || (stop.pointsEarned ?? 0) > 0) && (
          <span className="flex items-center gap-1 text-[11px] font-black text-amber-700"><Zap size={11} className="text-amber-500" />+{stop.pointsEarned ?? 50} pts</span>
        )}
      </div>

      {stop.status !== 'locked' ? (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onCheckin(stop)}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-800 py-2.5 text-sm font-black text-white shadow-md shadow-primary-200 transition-colors hover:bg-primary-700"
        >
          <Navigation size={14} />
          {stop.status === 'completed' ? 'Check-In Lagi' : stop.status === 'visited' ? 'Check-In Kembali' : 'Check-In Sekarang!'}
        </motion.button>
      ) : (
        <div className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-100 py-2.5 text-sm font-bold text-gray-400">
          <Lock size={14} /> Belum tersedia di rute ini
        </div>
      )}
    </motion.div>
  )
}

function StopMarker({ stop, selected, onSelect }: { stop: Stop; selected: boolean; onSelect: () => void }) {
  const type = TYPE_CONFIG[stop.type] ?? TYPE_CONFIG.REST_AREA
  const status = STATUS_CONFIG[stop.status] ?? STATUS_CONFIG.available
  const isHere = !!stop.isUserHere
  const isMain = stop.type === 'REST_AREA'
  const size = isHere ? 58 : isMain ? 52 : 42

  return (
    <motion.button
      onClick={onSelect}
      whileHover={{ scale: 1.12 }}
      whileTap={{ scale: 0.96 }}
      className="absolute z-20 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[4px] transition-all focus:outline-none"
      style={{
        left: `${stop.mapX}%`,
        top: `${stop.mapY}%`,
        width: size,
        height: size,
        background: stop.status === 'locked' ? '#f9fafb' : status.fill,
        borderColor: isHere ? '#1d4ed8' : selected ? '#0e2cba' : status.ring,
        boxShadow: isHere
          ? '0 0 0 7px rgba(29,78,216,0.18), 0 8px 28px rgba(29,78,216,0.35)'
          : selected
            ? '0 0 0 4px rgba(14,44,186,0.18), 0 8px 24px rgba(14,44,186,0.22)'
            : stop.status === 'locked'
              ? '0 4px 12px rgba(0,0,0,0.08)'
              : '0 6px 20px rgba(0,0,0,0.14)',
        opacity: stop.status === 'locked' ? 0.82 : 1,
      }}
    >
      {isHere && <motion.span className="absolute inset-[-8px] rounded-full border-4 border-blue-500" animate={{ scale: [1, 1.45, 1], opacity: [0.45, 0, 0.45] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }} />}
      {stop.status === 'locked' ? <Lock size={isMain ? 17 : 14} className="text-gray-400" /> : <span className="text-xl">{type.emoji}</span>}
      {stop.status === 'completed' && (
        <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-green-500 text-white">
          <CheckCircle size={11} />
        </span>
      )}
      {isHere && <MapPin size={13} className="absolute -bottom-1.5 right-0 rounded-full bg-primary-800 p-0.5 text-white" />}
    </motion.button>
  )
}

function StopLabel({ stop }: { stop: Stop }) {
  const status = STATUS_CONFIG[stop.status] ?? STATUS_CONFIG.available
  const above = (stop.mapY ?? 50) > 44
  return (
    <div
      className={cn('pointer-events-none absolute z-10 -translate-x-1/2 rounded-xl border bg-white/95 px-3 py-1.5 text-center shadow-sm backdrop-blur', stop.isUserHere && 'border-primary-400 bg-primary-800 text-white shadow-lg')}
      style={{ left: `${stop.mapX}%`, top: above ? `calc(${stop.mapY}% - 74px)` : `calc(${stop.mapY}% + 32px)`, borderColor: stop.isUserHere ? '#fbbf24' : '#e5e7eb' }}
    >
      {stop.isUserHere ? (
        <>
          <div className="text-[10px] font-black text-amber-300">KAMU DI SINI</div>
          <div className="whitespace-nowrap text-xs font-black">{shortName(stop.name)}</div>
          <div className="text-[9px] font-semibold text-blue-100">KM {stop.km}</div>
        </>
      ) : (
        <>
          <div className="max-w-[96px] truncate text-[11px] font-black text-gray-900">{shortName(stop.name)}</div>
          <div className="text-[9px] font-semibold" style={{ color: status.text }}>KM {stop.km}</div>
        </>
      )}
    </div>
  )
}

export function RouteMap({ restAreas, onStopClick, userLocation = 'ra-04' }: RouteMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const mapRef = useRef<HTMLDivElement>(null)

  const stops = useMemo<Stop[]>(() => {
    const source = restAreas?.filter((ra) => ra.route === 'Jakarta-Cikampek') ?? []
    const base = source.length > 0 ? source : FALLBACK_STOPS
    return [...base]
      .sort((a, b) => a.km - b.km)
      .map((ra, idx, arr) => normalizeStop(ra, idx, arr.length, userLocation))
  }, [restAreas, userLocation])

  const selectedStop = stops.find((stop) => stop.id === selectedId) ?? null
  const completed = stops.filter((stop) => stop.status === 'completed').length
  const visited = stops.filter((stop) => stop.status === 'visited').length
  const locked = stops.filter((stop) => stop.status === 'locked').length
  const pct = stops.length ? Math.round(((completed + visited) / stops.length) * 100) : 0
  const totalPts = stops.reduce((sum, stop) => sum + (stop.pointsEarned ?? 0), 0)
  const routePath = useMemo(() => makeRoutePath(stops), [stops])
  const routeSegments = useMemo(() => {
    const hereIndex = stops.findIndex((stop) => stop.isUserHere)
    return stops.slice(0, -1).map((stop, idx) => ({
      from: stop,
      to: stops[idx + 1],
      path: makeSegmentPath(stop, stops[idx + 1]),
      // Rute sampai marker "Kamu di sini" harus selalu tersambung,
      // walaupun ada pit stop yang masih available di antara checkpoint.
      passed: (hereIndex > 0 && idx < hereIndex) || isPassed(stop),
    }))
  }, [stops])

  useEffect(() => {
    const here = stops.find((stop) => stop.isUserHere)
    if (!here || !mapRef.current) return
    mapRef.current.scrollTo({ left: Math.max(0, ((here.mapX ?? 50) / 100) * mapRef.current.scrollWidth - mapRef.current.clientWidth / 2), behavior: 'smooth' })
  }, [stops])

  return (
    <div className="flex h-full flex-col overflow-hidden bg-gradient-to-b from-blue-50 via-sky-50 to-white">
      <div className="shrink-0 px-5 pt-4">
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-primary-800 px-5 py-3 text-white shadow-lg shadow-primary-900/10">
          <div>
            <p className="text-sm font-black">Jakarta → Bandung</p>
            <p className="text-[11px] font-semibold text-blue-100">149 KM · Tol Cikampek · route passport</p>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-bold">
            <span className="rounded-full bg-white/15 px-3 py-1">✅ {completed} completed</span>
            <span className="rounded-full bg-white/15 px-3 py-1">👣 {visited} visited</span>
            <span className="rounded-full bg-white/15 px-3 py-1">🔒 {locked} locked</span>
            <span className="rounded-full bg-amber-400 px-3 py-1 text-amber-950">⚡ {totalPts} pts</span>
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-200">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-green-500 via-blue-500 to-primary-800" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.2, ease: 'easeOut' }} />
        </div>
      </div>

      <div ref={mapRef} className="relative flex-1 overflow-auto px-4 py-4">
        <div className="relative min-h-[430px] min-w-[1080px] overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-[#d9f1eb] via-[#dbeafe] to-[#e7edff] shadow-inner">
          <div className="absolute left-6 top-6 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-blue-100 bg-white/90 text-xs font-black text-primary-800 shadow-sm">N</div>
          <div className="absolute -left-20 bottom-10 h-36 w-96 rounded-[50%] bg-emerald-200/45 blur-sm" />
          <div className="absolute right-20 top-12 h-0 w-0 border-b-[120px] border-l-[65px] border-r-[65px] border-b-slate-400/15 border-l-transparent border-r-transparent" />
          <div className="absolute right-36 top-18 h-0 w-0 border-b-[90px] border-l-[50px] border-r-[50px] border-b-slate-500/10 border-l-transparent border-r-transparent" />
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(14,44,186,.18) 1px, transparent 0)', backgroundSize: '22px 22px' }} />

          <svg viewBox="0 0 1100 430" className="absolute inset-0 h-full w-full">
            <path d={routePath} fill="none" stroke="rgba(255,255,255,.36)" strokeWidth="54" strokeLinecap="round" strokeLinejoin="round" />
            <path d={routePath} fill="none" stroke="rgba(14,44,186,.06)" strokeWidth="56" strokeLinecap="round" strokeLinejoin="round" />
            <path d={routePath} fill="none" stroke="#ffffff" strokeWidth="34" strokeLinecap="round" strokeLinejoin="round" />
            <path d={routePath} fill="none" stroke="#d1d5db" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
            <path d={routePath} fill="none" stroke="rgba(255,255,255,.78)" strokeWidth="2" strokeDasharray="18 18" strokeLinecap="round" strokeLinejoin="round" />
            {routeSegments.map((segment) => segment.passed && (
              <motion.path
                key={`road-${segment.from.id}-${segment.to.id}`}
                d={segment.path}
                fill="none"
                stroke="#0e2cba"
                strokeWidth="18"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />
            ))}
            {routeSegments.map((segment) => segment.passed && (
              <path key={`dash-${segment.from.id}-${segment.to.id}`} d={segment.path} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="2" strokeDasharray="14 14" strokeLinecap="round" strokeLinejoin="round" />
            ))}
          </svg>

          {stops.map((stop) => <StopLabel key={`label-${stop.id}`} stop={stop} />)}

          {stops.map((stop) => (
            <div key={stop.id} className="absolute" style={{ left: `${stop.mapX}%`, top: `${stop.mapY}%` }}>
              <AnimatePresence>
                {selectedStop?.id === stop.id && <StopPopup stop={stop} onCheckin={(s) => { onStopClick(s); setSelectedId(null) }} onClose={() => setSelectedId(null)} />}
              </AnimatePresence>
            </div>
          ))}

          {stops.map((stop) => (
            <StopMarker key={`marker-${stop.id}`} stop={stop} selected={selectedId === stop.id} onSelect={() => setSelectedId(selectedId === stop.id ? null : stop.id)} />
          ))}

          {stops.slice(0, -1).map((stop, idx) => {
            const next = stops[idx + 1]
            const midX = ((stop.mapX ?? 0) + (next.mapX ?? 0)) / 2
            const midY = ((stop.mapY ?? 0) + (next.mapY ?? 0)) / 2 - 4
            return (
              <div key={`dist-${stop.id}-${next.id}`} className="absolute z-10 -translate-x-1/2 rounded-full border border-gray-200 bg-white/90 px-2 py-0.5 text-[10px] font-bold text-gray-400 shadow-sm" style={{ left: `${midX}%`, top: `${midY}%` }}>
                {Math.max(0, next.km - stop.km)} km
              </div>
            )
          })}

          <div className="absolute bottom-4 left-4 rounded-2xl border border-blue-100 bg-white/90 px-4 py-3 shadow-sm backdrop-blur">
            <p className="text-[11px] font-black text-primary-800">{completed + visited}/{stops.length} Stop Selesai</p>
            <p className="mt-0.5 text-[10px] text-gray-500">Klik icon di rute untuk lihat detail dan check-in.</p>
          </div>
        </div>
      </div>

      <div className="shrink-0 border-t border-gray-100 bg-white/85 px-5 py-2 backdrop-blur-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            {[
              { color: '#22c55e', label: 'Completed', emoji: '✅' },
              { color: '#0ea5e9', label: 'Visited', emoji: '👣' },
              { color: '#2563eb', label: 'Available', emoji: '📍' },
              { color: '#9ca3af', label: 'Locked', emoji: '🔒' },
              { color: '#1d4ed8', label: 'Kamu di sini', emoji: '🧑' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full border-2 border-white shadow-sm" style={{ background: item.color }} />
                <span className="text-[10px] font-medium text-gray-500">{item.emoji} {item.label}</span>
              </div>
            ))}
          </div>
          <div className="hidden items-center gap-2 text-[10px] text-gray-400 xl:flex">
            <span>🏪 Rest Area</span><span>🚧 Gerbang</span><span>⛽ SPBU</span><span>☕ Tenant</span><span>🔀 Interchange</span>
          </div>
        </div>
      </div>
    </div>
  )
}
