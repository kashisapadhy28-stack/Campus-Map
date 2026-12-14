export type Confidence = 'verified' | 'partial' | 'indicative'

export interface Category {
  id: string
  label: string
  color: string
  icon: string
}

export interface FloorSummary {
  level: string
  use: string
}

export interface PlaceContact {
  phone?: string
  website?: string
  email?: string
}

export interface CampusPlace {
  id: string
  kind: string
  abbr: string
  name: string
  shortName: string
  category: string
  confidence: Confidence
  description: string
  departments: string[]
  facilities: string[]
  floors: string[]
  floorSummary: FloorSummary[]
  entrances: string[]
  contact: PlaceContact
  photo: string | null
  map: { svgId: string; labelX?: number; labelY?: number }
  keywords: string[]
}

export type FacilityPositionStatus =
  | 'recorded'
  | 'building-level'
  | 'unrecorded'

export interface CampusFacility {
  id: string
  label: string
  icon: string
  buildingId: string
  note: string
  category: string
  /** Floors where the facility is recorded in the approved indoor data. */
  floorIds: string[]
  /** Room records that carry the facility, used to open the floor plan. */
  roomIds: string[]
  /** How precisely the facility can be placed on the outdoor map. */
  positionStatus: FacilityPositionStatus
  /** Optional exact outdoor-map anchor; only set when a source records one. */
  mapPosition: { x: number; y: number; confidence: Confidence } | null
  verification: string
}

export interface QuickLink {
  label: string
  buildingId: string
  facility?: string
  icon: string
}

export interface CampusSource {
  id: string
  label: string
  detail: string
  use: string
}

export interface CampusData {
  id: string
  name: string
  shortName: string
  tagline: string
  address: string
  plusCode: string
  contact: { phone?: string; website?: string }
  map: { svg: string; viewBox: string; orientation: string; scale: string }
  sources: CampusSource[]
  dataConfidence: { level: string; note: string }
}

export interface BuildingsData {
  categories: Category[]
  buildings: CampusPlace[]
  facilities: CampusFacility[]
  quickLinks: QuickLink[]
}

export type ViewBox = { x: number; y: number; w: number; h: number }

export type IndoorConfidence = 'verified' | 'partial' | 'unverified'

export type RoomCategory =
  | 'classroom'
  | 'lab'
  | 'tutorial'
  | 'workshop'
  | 'studio'
  | 'office'
  | 'admin'
  | 'faculty'
  | 'amenity'
  | 'library'
  | 'circulation'
  | 'utility'
  | 'other'

export interface IndoorRoom {
  id: string
  number: string | null
  name: string
  category: RoomCategory
  categoryLabel: string
  color: string
  area: string | null
  confidence: IndoorConfidence
  note: string | null
  x: number | null
  y: number | null
  hasPin: boolean
}

export interface IndoorFloor {
  id: string
  label: string
  shortLabel: string
  level: number
  svg: string
  note: string
  imageWidth: number
  imageHeight: number
  sourcePage: number
  roomCount: number
  pinnedCount: number
  verifiedCount: number
  needsVerification: string[]
  rooms: IndoorRoom[]
}

export interface IndoorData {
  buildingId: string
  buildingName: string
  source: {
    document: string
    approval: string
    completionPlan: string
    architect: string
    note: string
  }
  generatedFrom: string
  floors: IndoorFloor[]
}

/* Phase 3 — smart search and navigation -------------------------------- */

export type SearchResultKind = 'building' | 'room' | 'facility' | 'department'

export interface CampusSearchResult {
  id: string
  kind: SearchResultKind
  title: string
  subtitle: string
  badge: string
  color: string
  buildingId: string
  buildingName: string
  buildingShortName: string
  floorId?: string
  floorLabel?: string
  roomId?: string
  category?: string
  confidence?: string
  searchText: string
}

export type NavNodeKind =
  | 'gate'
  | 'approach'
  | 'junction'
  | 'building-entrance'
  | 'parking'
  | 'landmark'

export type NavConfidence = 'verified' | 'indicative'

export interface NavNode {
  id: string
  x: number
  y: number
  kind: NavNodeKind
  label: string
  placeId?: string
  buildingId?: string
  note?: string
}

export interface NavEdge {
  id: string
  from: string
  to: string
  kind: 'footpath' | 'road' | 'connector'
  confidence: NavConfidence
  label: string
  points?: [number, number][]
  note?: string
}

export interface NavIndoorStatus {
  status: 'unavailable' | 'partial' | 'available'
  reason: string
  missing: string[]
  floorTransitions: unknown[]
}

export interface NavVerificationItem {
  id: string
  label: string
  detail: string
  affects: string[]
}

export interface NavigationData {
  version: number
  buildingId: string
  source: string
  map: { viewBox: string; orientation: string; scale: string }
  placeNodes: Record<string, string[]>
  nodes: NavNode[]
  edges: NavEdge[]
  indoor: NavIndoorStatus
  verification: NavVerificationItem[]
}

export interface RouteStep {
  id: string
  kind: 'start' | 'walk' | 'arrive' | 'indoor'
  text: string
  detail?: string
}

export interface PlannedRoute {
  key: string
  nodeIds: string[]
  points: [number, number][]
  edges: NavEdge[]
  endNode: NavNode
  startNode: NavNode
  verified: boolean
  indicativeEdges: NavEdge[]
  sameBuilding: boolean
  steps: RouteStep[]
}

export interface RouteFailure {
  reason: string
  detail: string
  indicativeAlternative: boolean
  missing: string[]
}

export type RouteState =
  | { ok: true; route: PlannedRoute }
  | { ok: false; failure: RouteFailure }

/* Phase 4 — QR identification -------------------------------------------- */

export type QrRecordKind = 'campus' | 'building' | 'floor' | 'room'

export type QrStatus = 'verified' | 'partial' | 'indicative' | 'unverified'

export interface QrAsset {
  svg: string
  png: string
}

export interface QrRecord {
  id: string
  kind: QrRecordKind
  targetId: string
  buildingId: string | null
  floorId: string | null
  roomId: string | null
  label: string
  shortLabel: string
  subtitle: string
  status: QrStatus
  instruction: string
  verification: string
  path: string
  content: string
  asset: QrAsset
  tags: string[]
  abbr?: string
  category?: string
  departments?: string[]
  facilities?: string[]
  entranceCount?: number
  floorCount?: number
  floors?: string[]
  hasIndoor?: boolean
  floorLabel?: string
  shortFloorLabel?: string
  level?: number
  roomCount?: number
  pinnedCount?: number
  verifiedCount?: number
  note?: string | null
  planSvg?: string
  needsVerification?: string[]
  number?: string | null
  name?: string
  categoryLabel?: string
  area?: string | null
  hasPin?: boolean
}

export interface QrRegistryCounts {
  total: number
  buildings: number
  buildingsVerified: number
  buildingsMarked: number
  floors: number
  rooms: number
  roomsPinned: number
  roomsVerified: number
  roomsMarked: number
  markedUnverified: number
}

export interface QrRegistry {
  version: number
  phase: string
  title: string
  generatedAt: string
  baseUrl: string
  environment: 'development' | 'deployment'
  generator: string
  registryPath: string
  signagePath: string
  adminPath: string
  note: string
  counts: QrRegistryCounts
  instructions: Record<QrRecordKind, string>
  records: QrRecord[]
}

export interface UserLocation {
  placeId: string
  label: string
  x: number
  y: number
  source: 'gps' | 'campus-spot'
  coords?: {
    lat: number
    lng: number
    accuracy: number
  }
}
