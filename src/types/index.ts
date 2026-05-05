// src/types/index.ts
export type RestAreaType = 'REST_AREA' | 'TOLL_GATE' | 'SPBU' | 'TENANT' | 'INTERCHANGE'
export type MarkerStatus = 'locked' | 'available' | 'visited' | 'completed'
export type BadgeTier = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY'
export type MissionType = 'CHECKIN' | 'TOLL_CHECK' | 'CCTV_VIEW' | 'QR_SCAN' | 'PROMO_REDEEM' | 'REPORT_ROAD' | 'PASSPORT_COMPLETE' | 'BADGE_UNLOCK'
export type MissionStatus = 'IN_PROGRESS' | 'COMPLETED' | 'CLAIMED'
export type RewardType = 'FB_DISCOUNT' | 'CASHBACK' | 'EMONEY_TOPUP' | 'TENANT_VOUCHER'
export type UserTier = 'EXPLORER' | 'TRAVELER' | 'NAVIGATOR' | 'LEGEND'

export interface RestArea {
  id: string
  name: string
  km: number
  direction: string
  route: string
  lat: number
  lng: number
  type: RestAreaType
  facilities: string[]
  description?: string
  imageUrl?: string
  isActive: boolean
  status?: MarkerStatus
  checkinCount?: number
}

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  tier: UserTier
  totalPoints: number
  currentPoints: number
  level: number
  joinedAt: Date
}

export interface Mission {
  id: string
  title: string
  description: string
  type: MissionType
  points: number
  isDaily: boolean
  isActive: boolean
  restAreaId?: string
  iconName?: string
  expiresAt?: Date
  userMission?: {
    status: MissionStatus
    completedAt?: Date
  }
}

export interface Badge {
  id: string
  name: string
  description: string
  tier: BadgeTier
  iconName: string
  condition: string
  isActive: boolean
  unlockedAt?: Date
  isUnlocked?: boolean
}

export interface Reward {
  id: string
  title: string
  description: string
  type: RewardType
  pointsCost: number
  value: string
  stock: number
  imageUrl?: string
  isActive: boolean
  expiresAt?: Date
}

export interface Checkin {
  id: string
  userId: string
  restAreaId: string
  lat: number
  lng: number
  pointsEarned: number
  createdAt: Date
  restArea?: RestArea
}

export interface PassportStamp {
  restAreaId: string
  restArea: RestArea
  stamped: boolean
  stampedAt?: Date
}

export interface PointsTransaction {
  id: string
  amount: number
  type: 'EARN' | 'SPEND'
  description: string
  createdAt: Date
}

export interface DashboardStats {
  user: User
  checkinCount: number
  missionCount: number
  badgeCount: number
  stampCount: number
  recentCheckins: (Checkin & { restArea: RestArea })[]
  activeMissions: Mission[]
}

export interface WrappedData {
  userId: string
  year: number
  totalCheckins: number
  totalPoints: number
  totalMissions: number
  totalBadges: number
  favoriteRestArea?: RestArea
  restAreasVisited: RestArea[]
  badgesUnlocked: Badge[]
  topMoment: string
}
