import * as THREE from 'three'
import type { IconName } from '../components/Icon'

export const GROUND_IMG_W = 934
export const GROUND_IMG_H = 1024
export const GROUND_CENTER_X = 468
export const GROUND_CENTER_Z = 492

export function groundImgToWorld(x: number, y: number, yHeight = 0): THREE.Vector3 {
  return new THREE.Vector3(x - GROUND_CENTER_X, yHeight, y - GROUND_CENTER_Z)
}

export interface GroundRoomAnchor {
  id: string
  title: string
  cx: number
  cy: number
  height: number
  priority: number
  minZoomDist: number
  tint: string
  badgeBg: string
  icon: IconName
  poly: Array<[number, number]>
}

export const GROUND_3D_ROOMS: GroundRoomAnchor[] = [
  {
    id: 'ground-001',
    title: 'Workshop 001',
    cx: 321,
    cy: 154,
    height: 36,
    priority: 10,
    minZoomDist: 4000,
    tint: '#c4b5fd',
    badgeBg: '#6d28d9',
    icon: 'building',
    poly: [
      [276, 34],
      [366, 34],
      [366, 274],
      [276, 274],
    ],
  },
  {
    id: 'ground-toilets',
    title: 'Washrooms',
    cx: 452,
    cy: 204,
    height: 18,
    priority: 6,
    minZoomDist: 4000,
    tint: '#99f6e4',
    badgeBg: '#0d9488',
    icon: 'users',
    poly: [
      [413, 170],
      [467, 160],
      [507, 216],
      [429, 252],
    ],
  },
  {
    id: 'ground-003',
    title: 'Exam Section',
    cx: 325,
    cy: 348,
    height: 24,
    priority: 8,
    minZoomDist: 4000,
    tint: '#fde68a',
    badgeBg: '#b45309',
    icon: 'pen',
    poly: [
      [286, 338],
      [352, 306],
      [382, 364],
      [318, 394],
    ],
  },
  {
    id: 'ground-004',
    title: 'Tutorial 004',
    cx: 372,
    cy: 405,
    height: 22,
    priority: 7,
    minZoomDist: 4000,
    tint: '#bae6fd',
    badgeBg: '#2563eb',
    icon: 'pen',
    poly: [
      [326, 396],
      [386, 367],
      [414, 409],
      [354, 439],
    ],
  },
  {
    id: 'ground-005',
    title: 'Laboratory',
    cx: 486,
    cy: 278,
    height: 28,
    priority: 9,
    minZoomDist: 4000,
    tint: '#f9a8d4',
    badgeBg: '#0f766e',
    icon: 'sparkle',
    poly: [
      [418, 269],
      [516, 225],
      [554, 285],
      [456, 333],
    ],
  },
  {
    id: 'ground-006-a',
    title: 'Language Lab',
    cx: 526,
    cy: 328,
    height: 24,
    priority: 7,
    minZoomDist: 4000,
    tint: '#f9a8d4',
    badgeBg: '#0f766e',
    icon: 'sparkle',
    poly: [
      [458, 334],
      [556, 286],
      [578, 322],
      [482, 371],
    ],
  },
  {
    id: 'ground-kitchen',
    title: 'Kitchen',
    cx: 552,
    cy: 366,
    height: 22,
    priority: 6,
    minZoomDist: 4000,
    tint: '#fed7aa',
    badgeBg: '#ea580c',
    icon: 'food',
    poly: [
      [484, 373],
      [582, 324],
      [606, 362],
      [508, 412],
    ],
  },
  {
    id: 'ground-006-b',
    title: 'Canteen 006-B',
    cx: 586,
    cy: 422,
    height: 28,
    priority: 9,
    minZoomDist: 4000,
    tint: '#fdba74',
    badgeBg: '#ea580c',
    icon: 'food',
    poly: [
      [508, 412],
      [606, 362],
      [652, 428],
      [552, 477],
    ],
  },
  {
    id: 'ground-generator-room',
    title: 'Generator',
    cx: 620,
    cy: 480,
    height: 18,
    priority: 5,
    minZoomDist: 4000,
    tint: '#cbd5e1',
    badgeBg: '#475569',
    icon: 'pin',
    poly: [
      [580, 470],
      [630, 452],
      [648, 488],
      [600, 508],
    ],
  },
  {
    id: 'ground-009-a',
    title: 'Boys Room 009-A',
    cx: 584,
    cy: 544,
    height: 18,
    priority: 6,
    minZoomDist: 4000,
    tint: '#99f6e4',
    badgeBg: '#0d9488',
    icon: 'users',
    poly: [
      [557, 529],
      [601, 515],
      [601, 566],
      [559, 566],
    ],
  },
  {
    id: 'ground-010',
    title: 'Principal 010',
    cx: 488,
    cy: 636,
    height: 20,
    priority: 8,
    minZoomDist: 4000,
    tint: '#fca5a5',
    badgeBg: '#6d28d9',
    icon: 'admin',
    poly: [
      [476, 618],
      [512, 618],
      [512, 658],
      [476, 658],
    ],
  },
  {
    id: 'ground-010-a',
    title: 'PA 010-A',
    cx: 534,
    cy: 636,
    height: 26,
    priority: 5,
    minZoomDist: 4000,
    tint: '#fef08a',
    badgeBg: '#d97706',
    icon: 'admin',
    poly: [
      [514, 618],
      [550, 618],
      [550, 658],
      [514, 658],
    ],
  },
  {
    id: 'ground-011',
    title: 'Admin 011',
    cx: 585,
    cy: 633,
    height: 18,
    priority: 6,
    minZoomDist: 4000,
    tint: '#fef08a',
    badgeBg: '#d97706',
    icon: 'admin',
    poly: [
      [552, 608],
      [606, 608],
      [606, 658],
      [552, 658],
    ],
  },
  {
    id: 'ground-012',
    title: 'Admin 012',
    cx: 508,
    cy: 690,
    height: 18,
    priority: 6,
    minZoomDist: 4000,
    tint: '#fef08a',
    badgeBg: '#d97706',
    icon: 'admin',
    poly: [
      [476, 670],
      [550, 670],
      [550, 709],
      [476, 709],
    ],
  },
  {
    id: 'ground-013',
    title: 'Registrar 013',
    cx: 590,
    cy: 690,
    height: 18,
    priority: 6,
    minZoomDist: 4000,
    tint: '#fef08a',
    badgeBg: '#d97706',
    icon: 'admin',
    poly: [
      [562, 670],
      [606, 670],
      [606, 709],
      [562, 709],
    ],
  },
  {
    id: 'ground-014',
    title: 'Accounts 014',
    cx: 505,
    cy: 734,
    height: 20,
    priority: 8,
    minZoomDist: 4000,
    tint: '#fde68a',
    badgeBg: '#d97706',
    icon: 'admin',
    poly: [
      [476, 711],
      [544, 711],
      [544, 757],
      [476, 757],
    ],
  },
  {
    id: 'ground-015',
    title: 'Board Room 015',
    cx: 584,
    cy: 756,
    height: 22,
    priority: 7,
    minZoomDist: 4000,
    tint: '#fca5a5',
    badgeBg: '#b91c1c',
    icon: 'users',
    poly: [
      [547, 711],
      [606, 711],
      [606, 802],
      [547, 802],
    ],
  },
  {
    id: 'ground-016',
    title: 'Reception 016',
    cx: 506,
    cy: 786,
    height: 18,
    priority: 6,
    minZoomDist: 4000,
    tint: '#bae6fd',
    badgeBg: '#2563eb',
    icon: 'info',
    poly: [
      [476, 759],
      [544, 759],
      [544, 812],
      [476, 812],
    ],
  },
  {
    id: 'ground-017',
    title: 'Trustee 017',
    cx: 462,
    cy: 833,
    height: 18,
    priority: 6,
    minZoomDist: 4000,
    tint: '#fca5a5',
    badgeBg: '#6d28d9',
    icon: 'admin',
    poly: [
      [429, 813],
      [508, 813],
      [508, 854],
      [429, 854],
    ],
  },
  {
    id: 'ground-017-a',
    title: 'Trustee 017-A',
    cx: 536,
    cy: 833,
    height: 26,
    priority: 5,
    minZoomDist: 4000,
    tint: '#fca5a5',
    badgeBg: '#6d28d9',
    icon: 'admin',
    poly: [
      [511, 813],
      [560, 813],
      [560, 854],
      [511, 854],
    ],
  },
  {
    id: 'ground-018',
    title: 'First Aid 018',
    cx: 594,
    cy: 833,
    height: 20,
    priority: 9,
    minZoomDist: 4000,
    tint: '#99f6e4',
    badgeBg: '#dc2626',
    icon: 'first-aid',
    poly: [
      [562, 813],
      [606, 813],
      [606, 854],
      [562, 854],
    ],
  },
  {
    id: 'ground-019',
    title: 'Computer Centre 019',
    cx: 518,
    cy: 902,
    height: 28,
    priority: 10,
    minZoomDist: 4000,
    tint: '#f9a8d4',
    badgeBg: '#0f766e',
    icon: 'monitor',
    poly: [
      [429, 856],
      [606, 856],
      [606, 944],
      [429, 944],
    ],
  },
  {
    id: 'ground-open-to-sky',
    title: 'Entrance Foyer',
    cx: 430,
    cy: 482,
    height: 6,
    priority: 1,
    minZoomDist: 4000,
    tint: '#e2e8f0',
    badgeBg: '#475569',
    icon: 'pin',
    poly: [
      [364, 458],
      [430, 418],
      [492, 504],
      [428, 546],
    ],
  },
  {
    id: 'ground-main-corridor',
    title: 'Corridor',
    cx: 446,
    cy: 686,
    height: 6,
    priority: 4,
    minZoomDist: 4000,
    tint: '#e2e8f0',
    badgeBg: '#475569',
    icon: 'pin',
    poly: [
      [432, 580],
      [474, 580],
      [474, 792],
      [432, 792],
    ],
  },
]

export interface GroundRoomVisual {
  anchor: GroundRoomAnchor
  group: THREE.Group
  mesh: THREE.Mesh
  material: THREE.MeshStandardMaterial
  edgeMat: THREE.LineBasicMaterial
}

export interface GroundFloor3DHandles {
  root: THREE.Group
  rooms: Map<string, GroundRoomVisual>
  clickableMeshes: THREE.Mesh[]
  selectionRing: THREE.Mesh
  userPinGroup: THREE.Group
  userPinRing: THREE.Mesh
  disposables: Array<{ dispose: () => void }>
}

function buildExtrudedRoomGeometry(poly: Array<[number, number]>, height: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  poly.forEach(([px, py], index) => {
    const sx = px - GROUND_CENTER_X
    const sy = -(py - GROUND_CENTER_Z)
    if (index === 0) shape.moveTo(sx, sy)
    else shape.lineTo(sx, sy)
  })
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.9,
    bevelSize: 0.9,
    bevelSegments: 2,
  })
  geo.rotateX(-Math.PI / 2)
  return geo
}

export function buildGroundFloor3DScene(planImageUrl: string): GroundFloor3DHandles {
  const root = new THREE.Group()
  const disposables: Array<{ dispose: () => void }> = []
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item)
    return item
  }

  // Dark forest lawn studio base beneath the architectural presentation slab (matching Outdoor)
  const lawnBaseGeo = track(new THREE.BoxGeometry(1080, 18, 1180))
  const lawnBaseMat = track(
    new THREE.MeshStandardMaterial({ color: '#2b5d27', roughness: 0.92, metalness: 0.02 }),
  )
  const lawnBase = new THREE.Mesh(lawnBaseGeo, lawnBaseMat)
  lawnBase.position.set(GROUND_IMG_W / 2 - GROUND_CENTER_X, -20, GROUND_IMG_H / 2 - GROUND_CENTER_Z)
  lawnBase.receiveShadow = true
  root.add(lawnBase)

  const earthEdgeGeo = track(new THREE.BoxGeometry(1076, 12, 1176))
  const earthEdgeMat = track(
    new THREE.MeshStandardMaterial({ color: '#243a27', roughness: 0.96, metalness: 0.01 }),
  )
  const earthEdge = new THREE.Mesh(earthEdgeGeo, earthEdgeMat)
  earthEdge.position.set(GROUND_IMG_W / 2 - GROUND_CENTER_X, -32, GROUND_IMG_H / 2 - GROUND_CENTER_Z)
  root.add(earthEdge)

  // Clean architectural white presentation plinth holding the textured Ground Floor plan
  const boardGeo = track(new THREE.BoxGeometry(GROUND_IMG_W + 16, 14, GROUND_IMG_H + 16))
  const boardMat = track(
    new THREE.MeshStandardMaterial({ color: '#e5e0d3', roughness: 0.85, metalness: 0.02 }),
  )
  const board = new THREE.Mesh(boardGeo, boardMat)
  board.position.set(GROUND_IMG_W / 2 - GROUND_CENTER_X, -7.2, GROUND_IMG_H / 2 - GROUND_CENTER_Z)
  board.receiveShadow = true
  board.castShadow = true
  root.add(board)

  const texLoader = new THREE.TextureLoader()
  const floorTex = track(texLoader.load(planImageUrl))
  floorTex.colorSpace = THREE.SRGBColorSpace
  floorTex.anisotropy = 8

  const planPlaneGeo = track(new THREE.PlaneGeometry(GROUND_IMG_W, GROUND_IMG_H))
  planPlaneGeo.rotateX(-Math.PI / 2)
  const planPlaneMat = track(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.88,
      metalness: 0.02,
    }),
  )
  const planPlane = new THREE.Mesh(planPlaneGeo, planPlaneMat)
  planPlane.position.set(GROUND_IMG_W / 2 - GROUND_CENTER_X, 0.15, GROUND_IMG_H / 2 - GROUND_CENTER_Z)
  planPlane.receiveShadow = true
  root.add(planPlane)

  // Extruded translucent 3D architectural room volumes over the clean floorplan
  const rooms = new Map<string, GroundRoomVisual>()
  const clickableMeshes: THREE.Mesh[] = []

  for (const anchor of GROUND_3D_ROOMS) {
    const group = new THREE.Group()
    group.userData.roomId = anchor.id

    const geo = track(buildExtrudedRoomGeometry(anchor.poly, anchor.height))
    const mat = track(
      new THREE.MeshStandardMaterial({
        color: anchor.tint,
        roughness: 0.42,
        metalness: 0.05,
        transparent: true,
        opacity: anchor.height <= 8 ? 0.16 : 0.28,
        depthWrite: false,
      }),
    )
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.y = 0.25
    mesh.castShadow = false
    mesh.receiveShadow = true
    mesh.userData.roomId = anchor.id
    group.add(mesh)

    const edgeGeo = track(new THREE.EdgesGeometry(geo, 18))
    const edgeMat = track(
      new THREE.LineBasicMaterial({
        color: '#1e293b',
        transparent: true,
        opacity: anchor.height <= 8 ? 0.24 : 0.48,
      }),
    )
    const edges = new THREE.LineSegments(edgeGeo, edgeMat)
    edges.position.y = 0.25
    group.add(edges)

    clickableMeshes.push(mesh)
    rooms.set(anchor.id, { anchor, group, mesh, material: mat, edgeMat })
    root.add(group)
  }

  // Highlight pulse ring on the currently selected 3D room
  const selectionRingGeo = track(new THREE.RingGeometry(12, 21, 36))
  selectionRingGeo.rotateX(-Math.PI / 2)
  const selectionRingMat = track(
    new THREE.MeshBasicMaterial({
      color: '#f59e0b',
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    }),
  )
  const selectionRing = new THREE.Mesh(selectionRingGeo, selectionRingMat)
  selectionRing.visible = false
  root.add(selectionRing)

  // 3D "You Are Here · Main Entrance" crimson pin matching the Outdoor Main Gate pin
  const userPinGroup = new THREE.Group()
  const pinMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ef2323',
      roughness: 0.28,
      metalness: 0.12,
      emissive: '#7f1d1d',
      emissiveIntensity: 0.25,
    }),
  )
  const whiteMat = track(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 }))

  const pinCone = new THREE.Mesh(track(new THREE.ConeGeometry(8.5, 19, 24)), pinMat)
  pinCone.rotation.x = Math.PI
  pinCone.position.y = 14
  pinCone.castShadow = true
  userPinGroup.add(pinCone)

  const pinHead = new THREE.Mesh(track(new THREE.SphereGeometry(10.5, 24, 24)), pinMat)
  pinHead.position.y = 26
  pinHead.castShadow = true
  userPinGroup.add(pinHead)

  const pinCore = new THREE.Mesh(track(new THREE.SphereGeometry(4, 16, 16)), whiteMat)
  pinCore.position.set(0, 26, -7.2)
  userPinGroup.add(pinCore)

  const ringGeo = track(new THREE.RingGeometry(12, 17, 32))
  ringGeo.rotateX(-Math.PI / 2)
  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: '#ef2323',
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    }),
  )
  const userPinRing = new THREE.Mesh(ringGeo, ringMat)
  userPinRing.position.y = 1.2
  userPinGroup.add(userPinRing)

  userPinGroup.position.copy(groundImgToWorld(454, 518, 0.5))
  root.add(userPinGroup)

  return {
    root,
    rooms,
    clickableMeshes,
    selectionRing,
    userPinGroup,
    userPinRing,
    disposables,
  }
}
