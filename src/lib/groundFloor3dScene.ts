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
    height: 34,
    priority: 10,
    tint: '#d8c8df',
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
    height: 22,
    priority: 6,
    tint: '#9fd9c7',
    badgeBg: '#0d9488',
    icon: 'users',
    poly: [
      [416, 174],
      [456, 148],
      [506, 216],
      [442, 254],
      [408, 210],
    ],
  },
  {
    id: 'ground-003',
    title: 'Exam Section',
    cx: 334,
    cy: 350,
    height: 24,
    priority: 8,
    tint: '#ede2a8',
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
    tint: '#b2d0de',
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
    tint: '#f2a1c1',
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
    cx: 522,
    cy: 328,
    height: 24,
    priority: 7,
    tint: '#f2a1c1',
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
    cx: 548,
    cy: 368,
    height: 22,
    priority: 6,
    tint: '#f2cca0',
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
    cx: 580,
    cy: 422,
    height: 28,
    priority: 9,
    tint: '#f2cca0',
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
    cx: 616,
    cy: 480,
    height: 18,
    priority: 5,
    tint: '#d3d9e0',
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
    cx: 580,
    cy: 544,
    height: 20,
    priority: 6,
    tint: '#9fd9c7',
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
    cx: 492,
    cy: 636,
    height: 22,
    priority: 8,
    tint: '#ebb0a3',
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
    height: 22,
    priority: 5,
    tint: '#ede3aa',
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
    cx: 582,
    cy: 633,
    height: 22,
    priority: 6,
    tint: '#ede3aa',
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
    cx: 512,
    cy: 690,
    height: 22,
    priority: 6,
    tint: '#ede3aa',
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
    cx: 586,
    cy: 690,
    height: 22,
    priority: 6,
    tint: '#ede3aa',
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
    cx: 508,
    cy: 734,
    height: 22,
    priority: 8,
    tint: '#ede3aa',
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
    cx: 580,
    cy: 756,
    height: 24,
    priority: 7,
    tint: '#ebb0a3',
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
    cx: 508,
    cy: 786,
    height: 22,
    priority: 6,
    tint: '#b2d0de',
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
    cx: 465,
    cy: 833,
    height: 22,
    priority: 6,
    tint: '#ebb0a3',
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
    height: 22,
    priority: 5,
    tint: '#ebb0a3',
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
    cx: 590,
    cy: 833,
    height: 22,
    priority: 9,
    tint: '#9fd9c7',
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
    height: 32,
    priority: 10,
    tint: '#f2a1c1',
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
    height: 1.5,
    priority: 1,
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
    cx: 448,
    cy: 686,
    height: 1.5,
    priority: 4,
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
  topMat: THREE.MeshStandardMaterial
  wallMat: THREE.MeshStandardMaterial
  edgeMat: THREE.LineBasicMaterial
  isCirculation: boolean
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

function buildExtrudedPoly(
  poly: Array<[number, number]>,
  height: number,
  bevel = false,
): THREE.ExtrudeGeometry {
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
    bevelEnabled: bevel,
    bevelThickness: bevel ? 0.6 : 0,
    bevelSize: bevel ? 0.6 : 0,
    bevelSegments: bevel ? 1 : 0,
  })
  geo.rotateX(-Math.PI / 2)
  geo.computeVertexNormals()
  return geo
}

function addWhiteWallSegment(
  group: THREE.Group,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  height: number,
  topMat: THREE.Material,
  sideMat: THREE.Material,
  edgeMat: THREE.LineBasicMaterial,
  track: <T extends { dispose: () => void }>(item: T) => T,
) {
  const len = Math.hypot(x2 - x1, y2 - y1)
  if (len < 1) return
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const midX = (x1 + x2) / 2
  const midY = (y1 + y2) / 2

  const geo = track(new THREE.BoxGeometry(len + thickness * 0.5, height, thickness))
  const mesh = new THREE.Mesh(geo, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat])
  mesh.position.set(midX - GROUND_CENTER_X, height / 2 + 0.2, midY - GROUND_CENTER_Z)
  mesh.rotation.y = -angle
  mesh.castShadow = true
  mesh.receiveShadow = true
  group.add(mesh)

  const edges = new THREE.LineSegments(track(new THREE.EdgesGeometry(geo, 30)), edgeMat)
  edges.position.copy(mesh.position)
  edges.rotation.copy(mesh.rotation)
  group.add(edges)
}

function addStaircase(
  group: THREE.Group,
  cx: number,
  cy: number,
  width: number,
  depth: number,
  steps: number,
  maxH: number,
  rotationY: number,
  stepMat: THREE.Material,
  edgeMat: THREE.LineBasicMaterial,
  track: <T extends { dispose: () => void }>(item: T) => T,
) {
  const stairGroup = new THREE.Group()
  stairGroup.position.set(cx - GROUND_CENTER_X, 0.2, cy - GROUND_CENTER_Z)
  stairGroup.rotation.y = rotationY

  const treadDepth = depth / steps
  for (let i = 0; i < steps; i++) {
    const h = ((i + 1) / steps) * maxH
    const geo = track(new THREE.BoxGeometry(width, h, treadDepth * 1.02))
    const mesh = new THREE.Mesh(geo, stepMat)
    mesh.position.set(0, h / 2, -depth / 2 + (i + 0.5) * treadDepth)
    mesh.castShadow = true
    mesh.receiveShadow = true
    stairGroup.add(mesh)

    const edges = new THREE.LineSegments(track(new THREE.EdgesGeometry(geo, 30)), edgeMat)
    edges.position.copy(mesh.position)
    stairGroup.add(edges)
  }
  group.add(stairGroup)
}

export function buildGroundFloor3DScene(): GroundFloor3DHandles {
  const root = new THREE.Group()
  const disposables: Array<{ dispose: () => void }> = []
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item)
    return item
  }

  // Dark forest studio base matching Outdoor 3D map aesthetic
  const lawnBaseGeo = track(new THREE.BoxGeometry(1080, 18, 1180))
  const lawnBaseMat = track(
    new THREE.MeshStandardMaterial({ color: '#2b5d27', roughness: 0.92, metalness: 0.02 }),
  )
  const lawnBase = new THREE.Mesh(lawnBaseGeo, lawnBaseMat)
  lawnBase.position.set(GROUND_IMG_W / 2 - GROUND_CENTER_X, -22, GROUND_IMG_H / 2 - GROUND_CENTER_Z)
  lawnBase.receiveShadow = true
  root.add(lawnBase)

  const earthEdgeGeo = track(new THREE.BoxGeometry(1076, 12, 1176))
  const earthEdgeMat = track(
    new THREE.MeshStandardMaterial({ color: '#243a27', roughness: 0.96, metalness: 0.01 }),
  )
  const earthEdge = new THREE.Mesh(earthEdgeGeo, earthEdgeMat)
  earthEdge.position.set(GROUND_IMG_W / 2 - GROUND_CENTER_X, -34, GROUND_IMG_H / 2 - GROUND_CENTER_Z)
  root.add(earthEdge)

  // Clean light-gray presentation plinth beneath the building (like Image 2)
  const boardGeo = track(new THREE.BoxGeometry(GROUND_IMG_W + 10, 14, GROUND_IMG_H + 10))
  const boardMat = track(
    new THREE.MeshStandardMaterial({ color: '#eaedf2', roughness: 0.88, metalness: 0.02 }),
  )
  const board = new THREE.Mesh(boardGeo, boardMat)
  board.position.set(GROUND_IMG_W / 2 - GROUND_CENTER_X, -7.2, GROUND_IMG_H / 2 - GROUND_CENTER_Z)
  board.receiveShadow = true
  board.castShadow = true
  root.add(board)

  // Clean crisp white architectural floor plate tracing the real building interior footprint (Image 2 style)
  const interiorPoly: Array<[number, number]> = [
    [270, 28],
    [396, 28],
    [400, 72],
    [448, 72],
    [460, 142],
    [515, 210],
    [658, 426],
    [654, 494],
    [608, 520],
    [612, 952],
    [422, 952],
    [422, 560],
    [352, 468],
    [276, 336],
    [270, 276],
  ]
  const interiorFloorGeo = track(buildExtrudedPoly(interiorPoly, 1.2, false))
  const interiorFloorMat = track(
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.86, metalness: 0.02 }),
  )
  const interiorFloor = new THREE.Mesh(interiorFloorGeo, interiorFloorMat)
  interiorFloor.position.y = -1.0
  interiorFloor.receiveShadow = true
  root.add(interiorFloor)

  // Subtle entrance welcome threshold & walkway apron at Main Entrance (clean architectural gray slab, zero printed text)
  const apronPoly: Array<[number, number]> = [
    [350, 444],
    [394, 418],
    [454, 514],
    [412, 540],
  ]
  const apronGeo = track(buildExtrudedPoly(apronPoly, 1.4, false))
  const apronMat = track(
    new THREE.MeshStandardMaterial({ color: '#e9eef4', roughness: 0.82, metalness: 0.02 }),
  )
  const apron = new THREE.Mesh(apronGeo, apronMat)
  apron.position.y = -0.6
  apron.receiveShadow = true
  root.add(apron)

  // Clean white 3D architectural partition & perimeter walls (matching Image 2 aesthetic)
  const archGroup = new THREE.Group()
  const whiteWallTopMat = track(
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55, metalness: 0.02 }),
  )
  const whiteWallSideMat = track(
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.72, metalness: 0.03 }),
  )
  const whiteWallEdgeMat = track(
    new THREE.LineBasicMaterial({ color: '#cbd5e1', transparent: true, opacity: 0.85 }),
  )

  const wallSegments: Array<[number, number, number, number, number]> = [
    // Corridor exterior left spine wall
    [428, 558, 428, 855, 16],
    // Entrance wing flanking walls framing the Main Entrance foyer cleanly
    [356, 444, 386, 492, 14],
    [438, 554, 496, 526, 15],
    // Courtyard / Pump Room interior partition walls
    [504, 466, 548, 442, 16],
    [548, 442, 574, 488, 16],
    [526, 508, 574, 488, 16],
    [504, 466, 526, 508, 16],
    // North Stairwell framing
    [370, 82, 434, 82, 16],
    [434, 82, 444, 140, 16],
    // West Corridor / Stair framing
    [276, 276, 366, 276, 16],
    [276, 276, 286, 336, 16],
    // South lobby / staircase bay framing
    [532, 566, 598, 566, 15],
  ]
  for (const [x1, y1, x2, y2, h] of wallSegments) {
    addWhiteWallSegment(
      archGroup,
      x1,
      y1,
      x2,
      y2,
      6,
      h,
      whiteWallTopMat,
      whiteWallSideMat,
      whiteWallEdgeMat,
      track,
    )
  }

  // Clean 3D stepped staircases at Main Entrance & interior stairwells
  const stairMat = track(
    new THREE.MeshStandardMaterial({ color: '#eef2f6', roughness: 0.74, metalness: 0.03 }),
  )
  const stairEdgeMat = track(
    new THREE.LineBasicMaterial({ color: '#94a3b8', transparent: true, opacity: 0.7 }),
  )
  // Main Entrance broad steps
  addStaircase(archGroup, 380, 482, 54, 24, 6, 4.5, Math.atan2(414 - 368, 510 - 446), stairMat, stairEdgeMat, track)
  // North Staircase
  addStaircase(archGroup, 408, 110, 34, 44, 7, 13, -0.5, stairMat, stairEdgeMat, track)
  // West Staircase
  addStaircase(archGroup, 306, 304, 34, 30, 6, 11, 0.25, stairMat, stairEdgeMat, track)
  // Mid-South Staircase
  addStaircase(archGroup, 562, 586, 36, 32, 6, 11, 0, stairMat, stairEdgeMat, track)
  // South Admin Corridor Staircase
  addStaircase(archGroup, 452, 788, 28, 34, 6, 11, 0, stairMat, stairEdgeMat, track)

  root.add(archGroup)

  // Solid text-free pastel 3D extruded rooms with clean white architectural walls
  const roomWallMatBase = track(
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.68, metalness: 0.03 }),
  )
  void roomWallMatBase

  const rooms = new Map<string, GroundRoomVisual>()
  const clickableMeshes: THREE.Mesh[] = []

  for (const anchor of GROUND_3D_ROOMS) {
    const group = new THREE.Group()
    group.userData.roomId = anchor.id
    const isCirculation = anchor.height <= 4

    const geo = track(buildExtrudedPoly(anchor.poly, anchor.height, !isCirculation))
    const topMat = track(
      isCirculation
        ? new THREE.MeshStandardMaterial({
            color: anchor.tint,
            roughness: 0.8,
            transparent: true,
            opacity: 0.04,
            depthWrite: false,
          })
        : new THREE.MeshStandardMaterial({
            color: anchor.tint,
            roughness: 0.64,
            metalness: 0.03,
          }),
    )
    const wallMat = track(
      isCirculation
        ? new THREE.MeshStandardMaterial({
            color: anchor.tint,
            roughness: 0.8,
            transparent: true,
            opacity: 0.04,
            depthWrite: false,
          })
        : new THREE.MeshStandardMaterial({
            color: '#f4f6f9',
            roughness: 0.72,
            metalness: 0.03,
          }),
    )

    const mesh = new THREE.Mesh(geo, [topMat, wallMat])
    mesh.position.y = 0.2
    mesh.castShadow = !isCirculation
    mesh.receiveShadow = true
    mesh.userData.roomId = anchor.id
    group.add(mesh)

    const edgeGeo = track(new THREE.EdgesGeometry(geo, 22))
    const edgeMat = track(
      new THREE.LineBasicMaterial({
        color: isCirculation ? '#94a3b8' : '#cbd5e1',
        transparent: true,
        opacity: isCirculation ? 0.16 : 0.9,
      }),
    )
    const edges = new THREE.LineSegments(edgeGeo, edgeMat)
    edges.position.y = 0.2
    group.add(edges)

    clickableMeshes.push(mesh)
    rooms.set(anchor.id, { anchor, group, mesh, topMat, wallMat, edgeMat, isCirculation })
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
