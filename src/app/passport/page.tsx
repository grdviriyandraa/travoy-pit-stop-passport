'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, MapPin, Trophy, CheckCircle, Lock, Share2, Star } from 'lucide-react'
import Link from 'next/link'
import { cn, getBadgeTierColor, getBadgeTierBg, DEMO_USER_ID, formatDate, formatPoints } from '@/lib/utils'

export default function PassportPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'stamps' | 'badges' | 'history'>('stamps')

  useEffect(() => {
    fetch(`/api/dashboard?userId=${DEMO_USER_ID}&_=${Date.now()}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
  }, [])

  if (loading) return (
    <div className="min-h-screen bg-[#060e4d] flex items-center justify-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        className="w-12 h-12 rounded-full border-4 border-primary-600 border-t-secondary"
      />
    </div>
  )

  const restAreas  = (data?.restAreas ?? []).filter((ra: any) => ra.type === 'REST_AREA')
  const allAreas   = data?.restAreas ?? []
  const stamped    = restAreas.filter((ra: any) => ra.status === 'completed')
  const badges     = data?.badges ?? []
  const recentCI   = data?.recentCheckins ?? []
  const progress   = restAreas.length > 0 ? (stamped.length / restAreas.length) * 100 : 0

  return (
    <div className="min-h-screen bg-[#060e4d]">
      {/* Page bg decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-primary-700/20 blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-secondary/8 blur-3xl translate-x-1/2 translate-y-1/2" />
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage:'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)', backgroundSize:'60px 60px' }}
        />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8">
        {/* Back nav */}
        <motion.div initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm font-medium transition-colors">
            <ArrowLeft size={15} /> Kembali ke Dashboard
          </Link>
        </motion.div>

        {/* Passport book */}
        <motion.div
          initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }}
          className="bg-gradient-to-br from-[#1a1060] to-[#0d0a40] rounded-3xl overflow-hidden shadow-2xl mb-6 border border-primary-600/20"
        >
          {/* Stripe top */}
          <div className="h-2 bg-gradient-to-r from-secondary via-yellow-300 to-secondary" />

          <div className="p-7">
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-secondary/60 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Republik Indonesia</p>
                <h1 className="text-white font-black text-4xl leading-none">PIT STOP</h1>
                <h2 className="text-secondary font-black text-4xl leading-none mt-0.5">PASSPORT</h2>
                <p className="text-primary-400 text-xs mt-2">Travoy by Jasa Marga · {new Date().getFullYear()}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="w-20 h-20 rounded-2xl bg-secondary/10 border-2 border-secondary/30 flex items-center justify-center text-5xl">
                  🛣️
                </div>
                <div className={cn('text-[10px] font-black px-3 py-1.5 rounded-full border',
                  data?.user?.tier === 'LEGEND'    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                  data?.user?.tier === 'NAVIGATOR' ? 'bg-purple-500/20 text-purple-300 border-purple-500/40' :
                  data?.user?.tier === 'TRAVELER'  ? 'bg-sky-500/20 text-sky-300 border-sky-500/40' :
                  'bg-white/10 text-white/60 border-white/20'
                )}>
                  {data?.user?.tier ?? 'EXPLORER'}
                </div>
              </div>
            </div>

            {/* Owner info grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { label: 'Nama Pemilik',  value: data?.user?.name   ?? '-' },
                { label: 'Member Since',  value: data?.user?.joinedAt ? new Date(data.user.joinedAt).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : '-' },
                { label: 'Total Points',  value: formatPoints(data?.user?.totalPoints), accent: true },
                { label: 'Level',         value: `Level ${data?.user?.level ?? 1}` },
              ].map(field => (
                <div key={field.label} className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <p className="text-white/40 text-[10px] uppercase tracking-wider mb-0.5">{field.label}</p>
                  <p className={cn('font-black text-sm', field.accent ? 'text-secondary' : 'text-white')}>
                    {field.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Passport progress bar */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-white/50 text-xs font-medium">Passport Completion</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-secondary font-black text-sm">{stamped.length}</span>
                  <span className="text-white/30 text-xs">/ {restAreas.length} rest area</span>
                </div>
              </div>
              <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-secondary to-yellow-300 rounded-full relative overflow-hidden"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1.5, ease: 'easeOut', delay: 0.3 }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                </motion.div>
              </div>
              <div className="flex justify-between mt-1.5">
                <span className="text-white/30 text-[10px]">0%</span>
                <span className="text-secondary/60 text-[10px]">{progress.toFixed(0)}% complete</span>
                <span className="text-white/30 text-[10px]">100%</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex bg-white/5 border border-white/10 rounded-2xl p-1 mb-6">
          {(['stamps','badges','history'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'flex-1 py-2.5 rounded-xl text-sm font-bold transition-all capitalize',
                activeTab === tab ? 'bg-white text-primary-900 shadow-sm' : 'text-white/50 hover:text-white/80'
              )}
            >
              {{ stamps:'📮 Stamps', badges:'🏅 Badges', history:'📋 History' }[tab]}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          {activeTab === 'stamps' && (
            <motion.div
              key="stamps"
              initial={{ opacity:0, y:15 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-15 }}
              className="bg-[#1a1060]/80 border border-white/10 rounded-3xl p-5"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-black">Stamp Collection</h3>
                <span className="text-secondary text-xs font-bold">{stamped.length}/{restAreas.length} stamps</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {restAreas.map((ra: any, i: number) => {
                  const isS = ra.status === 'completed'
                  const isV = ra.status === 'visited'
                  return (
                    <motion.div
                      key={ra.id}
                      initial={{ opacity:0, scale:0.8 }}
                      animate={{ opacity:1, scale:1 }}
                      transition={{ delay: i * 0.06 }}
                      className={cn(
                        'relative aspect-square rounded-2xl flex flex-col items-center justify-center p-3 border-2 text-center overflow-hidden',
                        isS ? 'bg-primary-800/40 border-secondary/60' :
                        isV ? 'bg-sky-900/20 border-sky-500/30' :
                             'bg-white/5 border-white/10'
                      )}
                    >
                      {/* Stamp watermark */}
                      {isS && (
                        <motion.div
                          initial={{ scale:0, rotate:-20, opacity:0 }}
                          animate={{ scale:1, rotate:-10, opacity:0.25 }}
                          transition={{ delay: 0.3 + i * 0.05, type:'spring' }}
                          className="absolute inset-2 rounded-xl border-4 border-secondary pointer-events-none"
                        />
                      )}
                      <span className="text-2xl relative z-10">🏪</span>
                      <p className={cn('text-[10px] font-black relative z-10 leading-tight mt-1',
                        isS ? 'text-secondary' : 'text-white/60'
                      )}>
                        KM {ra.km}
                      </p>
                      <p className="text-[9px] text-white/30 relative z-10 mt-0.5 truncate w-full text-center">
                        {(ra.name ?? '').replace('Rest Area ', '')}
                      </p>
                      <div className="mt-1.5 relative z-10">
                        {isS ? <span className="text-[9px] text-green-400 font-black">✓ STAMPED</span>
                              : isV ? <span className="text-[9px] text-sky-400">Visited</span>
                              : <Lock size={9} className="text-white/20 mx-auto" />}
                      </div>
                    </motion.div>
                  )
                })}
              </div>

              {/* All location types */}
              <div className="mt-5 pt-4 border-t border-white/10">
                <p className="text-white/40 text-[10px] uppercase tracking-wider font-bold mb-3">Semua Lokasi Dikunjungi</p>
                <div className="space-y-1.5">
                  {allAreas.filter((ra:any) => ra.status !== 'available' && ra.status !== 'locked').map((ra: any) => (
                    <div key={ra.id} className="flex items-center gap-3 bg-white/5 rounded-xl px-3 py-2 border border-white/10">
                      <span className="text-base">{({ REST_AREA:'🏪', TOLL_GATE:'🚧', SPBU:'⛽', TENANT:'☕', INTERCHANGE:'🔀' } as any)[ra.type] ?? '📍'}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-white font-bold truncate">{ra.name}</p>
                        <p className="text-[10px] text-white/40">KM {ra.km}</p>
                      </div>
                      <span className={cn('text-[9px] font-bold px-2 py-0.5 rounded-full',
                        ra.status === 'completed' ? 'bg-green-500/20 text-green-400' : 'bg-sky-500/20 text-sky-400'
                      )}>
                        {ra.status === 'completed' ? 'Completed' : 'Visited'}
                      </span>
                    </div>
                  ))}
                  {allAreas.filter((ra:any) => ra.status !== 'available' && ra.status !== 'locked').length === 0 && (
                    <p className="text-center text-white/30 text-xs py-4">Belum ada lokasi dikunjungi</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'badges' && (
            <motion.div
              key="badges"
              initial={{ opacity:0, y:15 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-15 }}
              className="space-y-4"
            >
              {/* Unlocked */}
              <div className="bg-[#1a1060]/80 border border-white/10 rounded-3xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-black">Badges Unlocked</h3>
                  <span className="text-secondary text-xs font-bold">{badges.length} badges</span>
                </div>
                {badges.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-5xl mb-3">🔒</p>
                    <p className="text-white/50 font-medium">Belum ada badge</p>
                    <p className="text-white/30 text-sm mt-1">Check-in pertama kamu akan unlock "First Pit Stop"!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {badges.map((ub: any, i: number) => (
                      <motion.div
                        key={ub.id ?? i}
                        initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay: i * 0.08 }}
                        className="relative bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-2xl p-4 overflow-hidden"
                      >
                        {/* Tier glow */}
                        <div className={cn('absolute inset-0 opacity-10 bg-gradient-to-br', getBadgeTierColor(ub.badge?.tier))} />
                        <div className="relative">
                          <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br shadow-lg mb-3', getBadgeTierColor(ub.badge?.tier))}>
                            <span className="text-2xl">🏅</span>
                          </div>
                          <p className="text-white font-black text-sm leading-tight">{ub.badge?.name}</p>
                          <p className="text-white/40 text-[10px] mt-0.5 leading-snug">{ub.badge?.description}</p>
                          <div className="flex items-center justify-between mt-2.5">
                            <span className={cn('text-[9px] font-black px-2 py-0.5 rounded border', getBadgeTierBg(ub.badge?.tier))}>
                              {ub.badge?.tier}
                            </span>
                            <span className="text-white/30 text-[9px]">{formatDate(ub.unlockedAt)}</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Locked badges preview */}
              <div className="bg-[#1a1060]/80 border border-white/10 rounded-3xl p-5">
                <h3 className="text-white/60 font-black text-sm mb-3">Badges yang Bisa Di-unlock</h3>
                <div className="space-y-2">
                  {[
                    { name:'Road Warrior',     tier:'COMMON',    hint:'Check-in di 5 rest area berbeda' },
                    { name:'Mission Master',   tier:'RARE',      hint:'Selesaikan 10 misi' },
                    { name:'KM 57 Regular',    tier:'EPIC',      hint:'Check-in 3x di Rest Area KM 57' },
                    { name:'Daily Grinder',    tier:'EPIC',      hint:'Selesaikan daily mission 7 hari berturut' },
                    { name:'Cikampek Conqueror',tier:'LEGENDARY',hint:'Kunjungi semua rest area rute Jakarta–Cikampek' },
                    { name:'Travoy Legend',    tier:'LEGENDARY', hint:'Raih 10.000 total points' },
                  ].filter(b => !badges.find((ub:any) => ub.badge?.name === b.name)).slice(0, 4).map((b, i) => (
                    <div key={i} className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-3">
                      <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                        <Lock size={13} className="text-white/20" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white/50 text-xs font-bold">{b.name}</p>
                        <p className="text-white/25 text-[10px]">{b.hint}</p>
                      </div>
                      <span className={cn('text-[9px] font-black px-2 py-0.5 rounded border opacity-40', getBadgeTierBg(b.tier))}>{b.tier}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity:0, y:15 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-15 }}
              className="bg-[#1a1060]/80 border border-white/10 rounded-3xl p-5"
            >
              <h3 className="text-white font-black mb-4">Riwayat Check-In</h3>
              {recentCI.length === 0 ? (
                <div className="text-center py-8 text-white/30">
                  <MapPin size={32} className="mx-auto mb-2 opacity-30" />
                  <p className="font-medium">Belum ada riwayat</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recentCI.map((ci: any, i: number) => (
                    <motion.div
                      key={ci.id ?? i}
                      initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }} transition={{ delay: i * 0.06 }}
                      className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-3"
                    >
                      <div className="w-10 h-10 rounded-xl bg-primary-800/50 border border-primary-600/30 flex items-center justify-center text-xl shrink-0">
                        🏪
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-bold text-sm truncate">{ci.restArea?.name ?? 'Rest Area'}</p>
                        <p className="text-white/40 text-xs mt-0.5">KM {ci.restArea?.km} · {formatDate(ci.createdAt)}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-secondary font-black text-sm">+{ci.pointsEarned ?? 50}</p>
                        <p className="text-white/30 text-[10px]">pts</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* CTA bottom */}
        <motion.div
          initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.5 }}
          className="mt-6 flex gap-3"
        >
          <Link href="/wrapped" className="flex-1 flex items-center justify-center gap-2 bg-secondary text-primary-900 font-black py-4 rounded-2xl shadow-lg shadow-secondary/20 hover:bg-yellow-400 transition-colors text-sm">
            🌟 Lihat Wrapped
          </Link>
          <Link href="/dashboard" className="flex-1 flex items-center justify-center gap-2 bg-white/10 border border-white/15 text-white font-bold py-4 rounded-2xl hover:bg-white/15 transition-colors text-sm">
            <MapPin size={15} /> Ke Peta
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
