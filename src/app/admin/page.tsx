'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Users, MapPin, Target, Trophy, Gift,
  BarChart2, ArrowLeft, TrendingUp, Zap,
  CheckCircle, RefreshCw, Activity, Database
} from 'lucide-react'
import Link from 'next/link'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Cell, LineChart, Line, CartesianGrid
} from 'recharts'
import { cn, getBadgeTierBg, formatPoints } from '@/lib/utils'

const TABS = [
  { id:'stats',      label:'Overview',   icon:BarChart2,   emoji:'📊' },
  { id:'users',      label:'Users',      icon:Users,       emoji:'👥' },
  { id:'rest_areas', label:'Rest Areas', icon:MapPin,      emoji:'🗺️'  },
  { id:'missions',   label:'Missions',   icon:Target,      emoji:'🎯' },
  { id:'badges',     label:'Badges',     icon:Trophy,      emoji:'🏅' },
  { id:'rewards',    label:'Rewards',    icon:Gift,        emoji:'🎁' },
] as const

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<typeof TABS[number]['id']>('stats')
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [lastRefresh, setLastRefresh] = useState(new Date())

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin?resource=${activeTab}&_=${Date.now()}`)
      const d = await res.json()
      setData(d)
      setLastRefresh(new Date())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [activeTab])

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-primary-800 text-white px-6 py-3.5 flex items-center gap-4 shadow-lg">
        <Link href="/dashboard" className="flex items-center gap-1.5 text-white/60 hover:text-white transition-colors text-sm">
          <ArrowLeft size={14} /> Dashboard
        </Link>
        <div className="w-px h-5 bg-primary-600" />
        <div className="flex items-center gap-2">
          <span>⚙️</span>
          <div>
            <h1 className="font-black text-base leading-none">Admin Demo Panel</h1>
            <p className="text-primary-300 text-[10px]">Travoy Pit Stop Passport</p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-primary-300 text-xs">
            <Activity size={12} className="text-green-400" />
            <span>Live</span>
            <span className="text-primary-500">·</span>
            <span>Refresh {lastRefresh.toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit', second:'2-digit' })}</span>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-1.5 bg-primary-700/60 hover:bg-primary-700 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
          >
            <RefreshCw size={11} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <div className="bg-amber-500/20 text-amber-300 text-[10px] font-black px-3 py-1.5 rounded-lg border border-amber-500/30">
            DEMO
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <nav className="w-52 bg-white border-r border-gray-100 p-3 flex flex-col gap-0.5">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left',
                activeTab === tab.id
                  ? 'bg-primary-800 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-primary-800'
              )}
            >
              <span className="text-base w-5 text-center">{tab.emoji}</span>
              <span className="flex-1">{tab.label}</span>
              {activeTab === tab.id && (
                <div className="w-1.5 h-1.5 rounded-full bg-secondary" />
              )}
            </button>
          ))}

          <div className="mt-auto pt-3 border-t border-gray-100">
            <div className="bg-primary-50 rounded-xl p-3 text-center">
              <Database size={16} className="text-primary-600 mx-auto mb-1" />
              <p className="text-[10px] font-bold text-primary-700">Supabase PostgreSQL</p>
              <p className="text-[9px] text-primary-400 mt-0.5">Prisma ORM · v5.7</p>
            </div>
          </div>
        </nav>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-3">
              <motion.div animate={{ rotate:360 }} transition={{ duration:1.5, repeat:Infinity, ease:'linear' }}
                className="w-10 h-10 rounded-full border-4 border-primary-100 border-t-primary-800"
              />
              <p className="text-gray-400 text-sm">Memuat data...</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity:0, y:10 }}
                animate={{ opacity:1, y:0 }}
                exit={{ opacity:0, y:-10 }}
                transition={{ duration:0.2 }}
              >
                {activeTab === 'stats'      && <StatsView     data={data} />}
                {activeTab === 'users'      && <UsersView     data={data?.users      ?? []} />}
                {activeTab === 'rest_areas' && <RestAreasView data={data?.restAreas  ?? []} />}
                {activeTab === 'missions'   && <MissionsView  data={data?.missions   ?? []} />}
                {activeTab === 'badges'     && <BadgesView    data={data?.badges     ?? []} />}
                {activeTab === 'rewards'    && <RewardsView   data={data?.rewards    ?? []} />}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  )
}

// ── Overview ──────────────────────────────────────────────────────────────
function StatsView({ data }: { data: any }) {
  const kpis = [
    { label:'Total Users',     value: data?.totalUsers ?? 0,       icon:'👥', color:'blue',   trend:'+12%' },
    { label:'Total Check-ins', value: data?.totalCheckins ?? 0,    icon:'📍', color:'green',  trend:'+28%' },
    { label:'Badges Earned',   value: data?.totalUserBadges ?? 0, icon:'🏅', color:'amber', trend:'DB' },
    { label:'Badge Catalog',   value: data?.totalBadges ?? 0, icon:'📚', color:'blue', trend:'active' },
    { label:'Redemptions',     value: data?.totalRedemptions ?? 0, icon:'🎁', color:'purple', trend:'+5%'  },
    { label:'Points Earned',   value: formatPoints(data?.totalPointsEarned ?? 0), icon:'⚡', color:'amber', trend:'+19%' },
  ]

  const colorMap: Record<string, string> = {
    blue:  'bg-blue-50   border-blue-200   text-blue-700',
    green: 'bg-green-50  border-green-200  text-green-700',
    purple:'bg-purple-50 border-purple-200 text-purple-700',
    amber: 'bg-amber-50  border-amber-200  text-amber-700',
  }

  const demoFlow = [
    { step:'User memilih rute Jakarta–Cikampek', done:true  },
    { step:'Melihat Rest Area KM 57 di peta',    done:true  },
    { step:'Melakukan GPS check-in simulasi',    done:true  },
    { step:'Mendapat +50 pts & passport stamp',  done:true  },
    { step:'Mission "KM 57 Explorer" selesai',   done:true  },
    { step:'Badge "First Pit Stop" masuk ke user_badges', done:(data?.totalUserBadges ?? 0) > 0  },
    { step:'Redeem voucher F&B di Reward Store', done:(data?.totalRedemptions ?? 0) > 0 },
    { step:'Aktivitas masuk ke Travoy Wrapped',  done:(data?.totalCheckins ?? 0) > 0 || (data?.totalRedemptions ?? 0) > 0 },
  ]

  const mockActivity = data?.checkinsByDay?.length ? data.checkinsByDay : [
    { name:'Sen', checkins:0 }, { name:'Sel', checkins:0 },
    { name:'Rab', checkins:0 }, { name:'Kam', checkins:0 },
    { name:'Jum', checkins:0 }, { name:'Sab', checkins:0 },
    { name:'Min', checkins:0 },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-black text-gray-900">Dashboard Overview</h2>
        <span className="text-xs text-gray-400">Data live dari Supabase PostgreSQL</span>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {kpis.map((k, i) => (
          <motion.div key={k.label} initial={{ opacity:0, y:15 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.08 }}
            className={cn('rounded-2xl p-5 border', colorMap[k.color])}
          >
            <div className="flex items-start justify-between mb-3">
              <span className="text-2xl">{k.icon}</span>
              <span className="text-xs font-bold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                {k.trend}
              </span>
            </div>
            <p className="text-3xl font-black">{k.value}</p>
            <p className="text-sm font-medium opacity-75 mt-1">{k.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-5">
        {/* Activity chart */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h3 className="font-black text-gray-900 mb-4 text-sm flex items-center gap-2">
            <TrendingUp size={14} className="text-primary-600" />
            Check-in per Hari (Demo)
          </h3>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={mockActivity} barSize={24}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize:11, fill:'#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ background:'#1e2d6b', border:'none', borderRadius:8, color:'#fff', fontSize:11 }} cursor={{ fill:'rgba(14,44,186,0.04)' }} />
              <Bar dataKey="checkins" radius={[6,6,0,0]}>
                {mockActivity.map((_item: any, i: number) => (
                  <Cell key={i} fill={i === mockActivity.length-1 ? '#ffc840' : '#0e2cba'} fillOpacity={i === mockActivity.length-1 ? 1 : 0.75} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Demo flow */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h3 className="font-black text-gray-900 mb-4 text-sm flex items-center gap-2">
            <Activity size={14} className="text-primary-600" />
            Demo Flow Status
          </h3>
          <div className="space-y-2.5">
            {demoFlow.map((item, i) => (
              <div key={i} className="flex items-start gap-2.5 text-xs">
                <div className={cn(
                  'w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5',
                  item.done ? 'bg-green-100' : 'bg-gray-100'
                )}>
                  {item.done
                    ? <CheckCircle size={11} className="text-green-600" />
                    : <div className="w-2 h-2 rounded-full bg-gray-300" />
                  }
                </div>
                <span className={item.done ? 'text-gray-700' : 'text-gray-400'}>{item.step}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary-800 to-secondary rounded-full" style={{ width: `${(demoFlow.filter(d=>d.done).length/demoFlow.length)*100}%` }} />
              </div>
              <span className="text-xs font-bold text-primary-800">
                {demoFlow.filter(d=>d.done).length}/{demoFlow.length}
              </span>
            </div>
          </div>
        </div>

        {/* Badge database feed */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h3 className="font-black text-gray-900 mb-4 text-sm flex items-center gap-2">
            <Trophy size={14} className="text-amber-500" />
            Recent Badge Unlocks
          </h3>
          {(data?.recentBadgeUnlocks ?? []).length === 0 ? (
            <div className="rounded-xl bg-gray-50 border border-dashed border-gray-200 p-5 text-center">
              <p className="text-2xl mb-1">🏅</p>
              <p className="text-xs font-bold text-gray-500">Belum ada badge di database</p>
              <p className="text-[10px] text-gray-400 mt-1">Setelah check-in sukses, record akan masuk ke tabel user_badges.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {(data?.recentBadgeUnlocks ?? []).map((ub: any) => (
                <div key={ub.id} className="flex items-center gap-3 rounded-xl bg-amber-50 border border-amber-100 p-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-sm">🏅</div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-black text-gray-900 truncate">{ub.badge?.name ?? 'Badge'}</p>
                    <p className="text-[10px] text-gray-500 truncate">{ub.user?.name ?? 'User'} · {new Date(ub.unlockedAt).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' })}</p>
                  </div>
                  <span className={cn('text-[9px] font-black px-2 py-0.5 rounded border', getBadgeTierBg(ub.badge?.tier))}>{ub.badge?.tier ?? 'COMMON'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Users ─────────────────────────────────────────────────────────────────
function UsersView({ data }: { data: any[] }) {
  const TIER: Record<string, string> = {
    EXPLORER: 'bg-gray-100 text-gray-600',
    TRAVELER: 'bg-sky-100 text-sky-700',
    NAVIGATOR:'bg-purple-100 text-purple-700',
    LEGEND:   'bg-amber-100 text-amber-700',
  }
  return (
    <div>
      <SectionHeader title="Users" count={data.length} icon="👥" />
      <AdminTable
        headers={['User','Tier','Level','Pts Tersedia','Total Pts','Check-ins','Badges','Misi']}
        rows={data.map(u => [
          <UserCell key={u.id} name={u.name} email={u.email} />,
          <TierBadge key="t" tier={u.tier} />,
          <span key="l" className="font-mono text-xs text-gray-700">Lv.{u.level ?? 1}</span>,
          <span key="cp" className="font-bold text-primary-800">{(u.currentPoints ?? 0).toLocaleString()}</span>,
          <span key="tp" className="font-bold text-gray-700">{(u.totalPoints ?? 0).toLocaleString()}</span>,
          <CountBadge key="ci" n={u._count?.checkins ?? 0} />,
          <CountBadge key="bd" n={u._count?.userBadges ?? 0} />,
          <CountBadge key="ms" n={u._count?.userMissions ?? 0} />,
        ])}
      />
    </div>
  )
}

// ── Rest Areas ────────────────────────────────────────────────────────────
function RestAreasView({ data }: { data: any[] }) {
  const TYPE: Record<string, string> = {
    REST_AREA:  'bg-blue-100 text-blue-700',
    TOLL_GATE:  'bg-red-100 text-red-700',
    SPBU:       'bg-green-100 text-green-700',
    TENANT:     'bg-amber-100 text-amber-700',
    INTERCHANGE:'bg-purple-100 text-purple-700',
  }
  return (
    <div>
      <SectionHeader title="Rest Areas" count={data.length} icon="🗺️" />
      <AdminTable
        headers={['Nama','KM','Tipe','Rute','Fasilitas','Check-ins','Status']}
        rows={data.map(ra => [
          <span key="n" className="font-medium text-gray-900 text-xs">{ra.name}</span>,
          <span key="km" className="font-mono text-xs text-gray-700">{ra.km}</span>,
          <span key="t" className={cn('text-[10px] font-black px-2 py-0.5 rounded-full', TYPE[ra.type] ?? 'bg-gray-100 text-gray-600')}>{ra.type}</span>,
          <span key="r" className="text-[10px] text-gray-500">{ra.route}</span>,
          <FacilityChips key="f" list={ra.facilities ?? []} />,
          <CountBadge key="ci" n={ra._count?.checkins ?? 0} />,
          <ActiveDot key="s" active={ra.isActive} />,
        ])}
      />
    </div>
  )
}

// ── Missions ──────────────────────────────────────────────────────────────
function MissionsView({ data }: { data: any[] }) {
  return (
    <div>
      <SectionHeader title="Missions" count={data.length} icon="🎯" />
      <div className="grid grid-cols-2 gap-3">
        {data.map(m => (
          <div key={m.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-2 gap-2">
              <div className="flex flex-wrap gap-1">
                {m.isDaily && <Chip text="DAILY" color="bg-amber-100 text-amber-700 border-amber-200" />}
                <Chip text={m.type} color="bg-primary-50 text-primary-700 border-primary-200" />
              </div>
              <span className="text-xs font-black text-primary-800 shrink-0 bg-primary-50 px-2 py-0.5 rounded-full">+{m.points}</span>
            </div>
            <h3 className="font-black text-gray-900 text-sm mb-0.5">{m.title}</h3>
            <p className="text-xs text-gray-500 leading-relaxed">{m.description}</p>
            <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
              <ActiveDot active={m.isActive} />
              <span className="text-xs text-primary-600 font-bold">{m._count?.userMissions ?? 0} completions</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Badges ────────────────────────────────────────────────────────────────
function BadgesView({ data }: { data: any[] }) {
  return (
    <div>
      <SectionHeader title="Badges" count={data.length} icon="🏅" />
      <QuickCreateBadge />
      <div className="grid grid-cols-3 gap-3">
        {data.map(b => (
          <div key={b.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-2xl shadow-md">
                🏅
              </div>
              <div>
                <p className="font-black text-sm text-gray-900 leading-tight">{b.name}</p>
                <span className={cn('text-[9px] font-black px-2 py-0.5 rounded border', getBadgeTierBg(b.tier))}>{b.tier}</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed mb-2">{b.description}</p>
            <div className="flex items-center justify-between">
              <ActiveDot active={b.isActive} />
              <span className="text-xs text-primary-600 font-bold">{b._count?.userBadges ?? 0} unlocked</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}



function QuickCreateBadge() {
  const [loading, setLoading] = useState(false)
  const create = async () => {
    setLoading(true)
    try {
      await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resource: 'badge',
          name: `Admin Badge ${Date.now().toString().slice(-4)}`,
          description: 'Badge demo yang dibuat dari Admin Panel. Logika unlock dapat memakai condition custom untuk pengembangan berikutnya.',
          tier: 'COMMON',
          iconName: 'Trophy',
          condition: `ADMIN_BADGE_${Date.now()}`,
        }),
      })
      window.location.reload()
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="mb-4 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-3">
      <div>
        <p className="font-black text-sm text-amber-800">Admin bisa tambah badge catalog</p>
        <p className="text-xs text-amber-700/70">Data masuk ke tabel badges dan muncul di tab Badge Collection.</p>
      </div>
      <button onClick={create} disabled={loading} className="px-3 py-2 rounded-xl bg-primary-800 text-white text-xs font-black disabled:opacity-60">
        {loading ? 'Membuat...' : '+ Badge Demo'}
      </button>
    </div>
  )
}

function QuickCreateReward() {
  const [loading, setLoading] = useState(false)
  const create = async () => {
    setLoading(true)
    try {
      await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resource: 'reward',
          title: `Kupon Demo ${Date.now().toString().slice(-4)}`,
          description: 'Kupon contoh dari Admin Panel. Catatan rekayasa: redeem mengurangi poin, membuat redemption, dan masuk Travoy Wrapped.',
          type: 'TENANT_VOUCHER',
          pointsCost: 100,
          value: 'Demo Coupon',
          stock: 25,
        }),
      })
      window.location.reload()
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="mb-4 bg-purple-50 border border-purple-200 rounded-2xl p-4 flex items-center justify-between gap-3">
      <div>
        <p className="font-black text-sm text-purple-800">Admin bisa tambah reward kupon</p>
        <p className="text-xs text-purple-700/70">Data masuk ke tabel rewards dan langsung bisa di-redeem user jika poin cukup.</p>
      </div>
      <button onClick={create} disabled={loading} className="px-3 py-2 rounded-xl bg-primary-800 text-white text-xs font-black disabled:opacity-60">
        {loading ? 'Membuat...' : '+ Kupon Demo'}
      </button>
    </div>
  )
}

// ── Rewards ───────────────────────────────────────────────────────────────
function RewardsView({ data }: { data: any[] }) {
  const EMOJI: Record<string,string> = { FB_DISCOUNT:'🍔', CASHBACK:'💰', EMONEY_TOPUP:'💳', TENANT_VOUCHER:'🛍️' }
  return (
    <div>
      <SectionHeader title="Rewards" count={data.length} icon="🎁" />
      <QuickCreateReward />
      <div className="grid grid-cols-2 gap-3">
        {data.map(r => (
          <div key={r.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-11 h-11 bg-amber-50 rounded-xl flex items-center justify-center text-2xl border border-amber-100 shrink-0">
                {EMOJI[r.type] ?? '🎁'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-black text-sm text-gray-900 truncate">{r.title}</p>
                <Chip text={r.type} color="bg-gray-100 text-gray-500 border-gray-200" />
              </div>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed mb-3">{r.description}</p>
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <div className="flex items-center gap-1">
                <Zap size={11} className="text-amber-500" />
                <span className="text-xs font-black text-primary-800">{r.pointsCost} pts</span>
                <span className="text-[10px] text-gray-400">· stok {r.stock}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-primary-600 font-bold">{r._count?.redemptions ?? 0}×</span>
                <ActiveDot active={r.isActive} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Reusable sub-components ───────────────────────────────────────────────
function SectionHeader({ title, count, icon }: { title: string; count: number; icon: string }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <span className="text-2xl">{icon}</span>
      <h2 className="text-xl font-black text-gray-900">{title}</h2>
      <span className="bg-primary-50 text-primary-700 font-black text-sm px-3 py-1 rounded-full border border-primary-100">
        {count}
      </span>
    </div>
  )
}

function AdminTable({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {headers.map(h => (
                <th key={h} className="text-left px-4 py-3 text-[10px] font-black text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                {row.map((cell, j) => (
                  <td key={j} className="px-4 py-3">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function UserCell({ name, email }: { name: string; email: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-800 font-black text-sm flex items-center justify-center shrink-0">
        {name?.charAt(0) ?? 'U'}
      </div>
      <div>
        <p className="font-bold text-xs text-gray-900">{name}</p>
        <p className="text-[10px] text-gray-400">{email}</p>
      </div>
    </div>
  )
}

function TierBadge({ tier }: { tier: string }) {
  const colors: Record<string,string> = {
    EXPLORER:'bg-gray-100 text-gray-600', TRAVELER:'bg-sky-100 text-sky-700',
    NAVIGATOR:'bg-purple-100 text-purple-700', LEGEND:'bg-amber-100 text-amber-700',
  }
  return <span className={cn('text-[10px] font-black px-2 py-0.5 rounded-full', colors[tier] ?? colors.EXPLORER)}>{tier}</span>
}

function CountBadge({ n }: { n: number }) {
  return <span className="font-bold text-sm text-gray-700">{n}</span>
}

function ActiveDot({ active }: { active: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={cn('w-2 h-2 rounded-full', active ? 'bg-green-500' : 'bg-gray-300')} />
      <span className={cn('text-[10px] font-bold', active ? 'text-green-600' : 'text-gray-400')}>{active ? 'Active' : 'Inactive'}</span>
    </div>
  )
}

function FacilityChips({ list }: { list: string[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {list.slice(0, 3).map(f => (
        <span key={f} className="text-[9px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-medium">{f}</span>
      ))}
      {list.length > 3 && <span className="text-[9px] text-gray-400">+{list.length-3}</span>}
    </div>
  )
}

function Chip({ text, color }: { text: string; color: string }) {
  return <span className={cn('inline-block text-[9px] font-black px-1.5 py-0.5 rounded border', color)}>{text}</span>
}
