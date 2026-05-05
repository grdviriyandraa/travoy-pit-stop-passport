// src/lib/utils.ts
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { BadgeTier, RestAreaType, UserTier } from "@/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPoints(points: number | undefined | null): string {
  const n = points ?? 0
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return n.toString()
}

export function safeNumber(val: unknown, fallback = 0): number {
  const n = Number(val)
  return isNaN(n) ? fallback : n
}

export function getBadgeTierColor(tier: BadgeTier | string | undefined): string {
  const colors: Record<string, string> = {
    COMMON: 'from-gray-400 to-gray-500',
    RARE: 'from-sky-400 to-blue-500',
    EPIC: 'from-purple-500 to-violet-600',
    LEGENDARY: 'from-amber-400 to-yellow-500',
  }
  return colors[tier ?? ''] ?? colors.COMMON
}

export function getBadgeTierBg(tier: BadgeTier | string | undefined): string {
  const colors: Record<string, string> = {
    COMMON: 'bg-gray-100 text-gray-600 border-gray-300',
    RARE: 'bg-sky-50 text-sky-700 border-sky-300',
    EPIC: 'bg-purple-50 text-purple-700 border-purple-300',
    LEGENDARY: 'bg-amber-50 text-amber-700 border-amber-300',
  }
  return colors[tier ?? ''] ?? colors.COMMON
}

export function getRestAreaTypeColor(type: RestAreaType | string): string {
  const colors: Record<string, string> = {
    REST_AREA: '#0e2cba',
    TOLL_GATE: '#dc2626',
    SPBU: '#16a34a',
    TENANT: '#f59e0b',
    INTERCHANGE: '#7c3aed',
  }
  return colors[type] ?? '#6b7280'
}

export function getRestAreaTypeLabel(type: RestAreaType | string): string {
  const labels: Record<string, string> = {
    REST_AREA: 'Rest Area',
    TOLL_GATE: 'Gerbang Tol',
    SPBU: 'SPBU',
    TENANT: 'Tenant',
    INTERCHANGE: 'Simpang Susun',
  }
  return labels[type] ?? type
}

export function getUserTierLabel(tier: UserTier | string | undefined): string {
  const labels: Record<string, string> = {
    EXPLORER: 'Explorer',
    TRAVELER: 'Traveler',
    NAVIGATOR: 'Navigator',
    LEGEND: 'Legend',
  }
  return labels[tier ?? ''] ?? 'Explorer'
}

export function getUserTierColor(tier: UserTier | string | undefined): string {
  const colors: Record<string, string> = {
    EXPLORER: 'text-gray-600 bg-gray-100',
    TRAVELER: 'text-sky-600 bg-sky-100',
    NAVIGATOR: 'text-purple-600 bg-purple-100',
    LEGEND: 'text-amber-600 bg-amber-100',
  }
  return colors[tier ?? ''] ?? colors.EXPLORER
}

export function getXpForLevel(level: number): number {
  return level * 200
}

export function getLevelFromPoints(points: number): number {
  return Math.floor(points / 200) + 1
}

export function generateVoucherCode(prefix: string = 'TRV'): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = prefix + '-'
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

export function formatDate(date: string | Date | undefined): string {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatRelativeTime(date: string | Date | undefined): string {
  if (!date) return ''
  const d = new Date(date)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffDays = Math.floor(diffMs / 86400000)
  if (diffDays === 0) return 'Hari ini'
  if (diffDays === 1) return 'Kemarin'
  if (diffDays < 7) return `${diffDays} hari lalu`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} minggu lalu`
  return formatDate(date)
}

export const DEMO_USER_ID = process.env.NEXT_PUBLIC_DEMO_USER_ID || 'user-gerard'

export const JAKARTA_CIKAMPEK_CENTER: [number, number] = [-6.32, 107.2]

export const POINTS_CONFIG = {
  CHECKIN: 50,
  MISSION_COMPLETE: 100,
  PASSPORT_ROUTE: 200,
}
