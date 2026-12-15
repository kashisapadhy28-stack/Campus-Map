import * as THREE from 'three'
import type { PlannedRoute } from '../types'

// Convert SVG 1600x1000 map coordinates into Three.js world space centered near campus core
export const WORLD_OFFSET_X = 800
export const WORLD_OFFSET_Z = 520

export function svgToWorld(svgX: number, svgY: number, y = 0): THREE.Vector3 {
  return new THREE.Vector3(svgX - WORLD_OFFSET_X, y, svgY - WORLD_OFFSET_Z)
}

export interface LandmarkAnchor {
  id: string
  category: string
  svgX: number
  svgY: number
  height: number
  title: string
  subtitle?: string
  kind: 'college' | 'building' | 'sports' | 'turf' | 'parking' | 'gate'
  badgeBg: string
}

export const LANDMARK_ANCHORS: LandmarkAnchor[] = [
  {
    id: 'main-academic',
    category: 'academic',
    svgX: 795,
    svgY: 420,
    height: 112,
    title: 'College of Engineering & Visual Arts',
    subtitle: 'CEVA · G+6',
    kind: 'college',
    badgeBg: '#dc2626',
  },
  {
    id: 'padmabhushan',
    category: 'academic',
    svgX: 640,
    svgY: 672,
    height: 68,
    title: 'Padmabhushan Bldg.',
    kind: 'building',
    badgeBg: '#0f233c',
  },
  {
    id: 'sports-complex',
    category: 'sports',
    svgX: 1120,
    svgY: 680,
    height: 70,
    title: 'Sports Complex & Gym',
    kind: 'sports',
    badgeBg: '#eab308',
  },
  {
    id: 'turf',
    category: 'sports',
    svgX: 910,
    svgY: 755,
    height: 22,
    title: 'Vasantdada Patil Turf',
    kind: 'turf',
    badgeBg: '#2563eb',
  },
  {
    id: 'parking-west',
    category: 'parking',
    svgX: 495,
    svgY: 415,
    height: 18,
    title: 'West Parking',
    kind: 'parking',
    badgeBg: '#2563eb',
  },
  {
    id: 'parking-south',
    category: 'parking',
    svgX: 830,
    svgY: 930,
    height: 18,
    title: 'South Parking',
    kind: 'parking',
    badgeBg: '#2563eb',
  },
  {
    id: 'main-gate',
    category: 'gate',
    svgX: 700,
    svgY: 225,
    height: 36,
    title: 'Main Entrance',
    kind: 'gate',
    badgeBg: '#dc2626',
  },
]

function createTurfTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 300
  const ctx = canvas.getContext('2d')!

  const stripes = 12
  const sw = canvas.width / stripes
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2b7a30' : '#358e39'
    ctx.fillRect(i * sw, 0, sw + 1, canvas.height)
  }

  // Pitch markings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'
  ctx.lineWidth = 4
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36)
  ctx.beginPath()
  ctx.moveTo(canvas.width / 2, 18)
  ctx.lineTo(canvas.width / 2, canvas.height - 18)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(canvas.width / 2, canvas.height / 2, 46, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeRect(18, canvas.height / 2 - 62, 54, 124)
  ctx.strokeRect(canvas.width - 72, canvas.height / 2 - 62, 54, 124)
  ctx.strokeRect(18, canvas.height / 2 - 34, 22, 68)
  ctx.strokeRect(canvas.width - 40, canvas.height / 2 - 34, 22, 68)

  const tex = new THREE.CanvasTexture(canvas)
  tex.anisotropy = 4
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createFacadeTexture(floors: number, baseHex: string, windowHex = '#334e68'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = baseHex
  ctx.fillRect(0, 0, 256, 256)

  const floorH = 256 / Math.max(floors, 1)
  for (let f = 0; f < floors; f++) {
    const y = f * floorH
    // Concrete floor slab band
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)'
    ctx.fillRect(0, y, 256, 4)

    // Window strip with mullions
    const winY = y + floorH * 0.28
    const winH = floorH * 0.44
    ctx.fillStyle = windowHex
    for (let x = 14; x < 242; x += 32) {
      ctx.fillRect(x, winY, 20, winH)
      ctx.fillStyle = 'rgba(186, 230, 253, 0.22)'
      ctx.fillRect(x + 2, winY + 2, 7, winH - 4)
      ctx.fillStyle = windowHex
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createParkingTexture(cols = 2, rows = 7): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#47525e'
  ctx.fillRect(0, 0, 256, 256)

  ctx.strokeStyle = 'rgba(241, 245, 249, 0.85)'
  ctx.lineWidth = 3
  if (cols === 2) {
    for (let r = 1; r < rows; r++) {
      const y = (r * 256) / rows
      ctx.beginPath()
      ctx.moveTo(6, y)
      ctx.lineTo(106, y)
      ctx.moveTo(150, y)
      ctx.lineTo(250, y)
      ctx.stroke()
    }
    ctx.setLineDash([12, 10])
    ctx.beginPath()
    ctx.moveTo(128, 8)
    ctx.lineTo(128, 248)
    ctx.stroke()
  } else {
    for (let c = 1; c < rows; c++) {
      const x = (c * 256) / rows
      ctx.beginPath()
      ctx.moveTo(x, 8)
      ctx.lineTo(x, 248)
      ctx.stroke()
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeBox(
  svgX: number,
  svgY: number,
  w: number,
  d: number,
  h: number,
  material: THREE.Material | THREE.Material[],
  yBase = 0,
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d)
  const mesh = new THREE.Mesh(geo, material)
  mesh.position.set(svgX + w / 2 - WORLD_OFFSET_X, yBase + h / 2, svgY + d / 2 - WORLD_OFFSET_Z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function makeCar(svgX: number, svgY: number, color: string, rotateY = 0): THREE.Group {
  const car = new THREE.Group()
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(14, 5, 24),
    new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.15 }),
  )
  body.position.y = 3
  body.castShadow = true
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(11, 4.2, 13),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.25, metalness: 0.2 }),
  )
  cabin.position.set(0, 7, -1)
  cabin.castShadow = true
  car.add(body, cabin)
  car.position.set(svgX - WORLD_OFFSET_X, 0.5, svgY - WORLD_OFFSET_Z)
  car.rotation.y = rotateY
  return car
}

function makeTree(svgX: number, svgY: number, radius: number, variant = 0): THREE.Group {
  const tree = new THREE.Group()
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(1.8, 2.5, radius * 0.9, 7),
    new THREE.MeshStandardMaterial({ color: '#5c3d28', roughness: 0.9 }),
  )
  trunk.position.y = radius * 0.45
  trunk.castShadow = true

  const crownColors = ['#266224', '#2f742b', '#388533']
  const highlightColors = ['#42953a', '#4fa644', '#5bb34f']
  const mainCrown = new THREE.Mesh(
    new THREE.DodecahedronGeometry(radius * 1.15, 1),
    new THREE.MeshStandardMaterial({ color: crownColors[variant % 3], roughness: 0.85, flatShading: true }),
  )
  mainCrown.position.y = radius * 1.35
  mainCrown.scale.set(1, 0.88, 1)
  mainCrown.castShadow = true
  mainCrown.receiveShadow = true

  const upperCrown = new THREE.Mesh(
    new THREE.DodecahedronGeometry(radius * 0.72, 1),
    new THREE.MeshStandardMaterial({ color: highlightColors[variant % 3], roughness: 0.8, flatShading: true }),
  )
  upperCrown.position.set(radius * 0.18, radius * 1.9, -radius * 0.14)
  upperCrown.castShadow = true

  tree.add(trunk, mainCrown, upperCrown)
  tree.position.set(svgX - WORLD_OFFSET_X, 0.5, svgY - WORLD_OFFSET_Z)
  return tree
}

export interface Campus3DSceneHandles {
  root: THREE.Group
  buildingGroups: Map<string, THREE.Group>
  buildingMeshes: THREE.Object3D[]
  routeGroup: THREE.Group
  userPinGroup: THREE.Group
  userPinRing: THREE.Mesh
  disposables: Array<{ dispose: () => void }>
}

export function buildCampus3DScene(): Campus3DSceneHandles {
  const root = new THREE.Group()
  const buildingGroups = new Map<string, THREE.Group>()
  const buildingMeshes: THREE.Object3D[] = []
  const disposables: Array<{ dispose: () => void }> = []

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item)
    return item
  }

  // 1. Subtle studio floor under the floating 3D campus island
  const earthMat = track(new THREE.MeshStandardMaterial({ color: '#1a2c1e', roughness: 0.98 }))
  const earth = new THREE.Mesh(track(new THREE.PlaneGeometry(5200, 5200)), earthMat)
  earth.rotation.x = -Math.PI / 2
  earth.position.y = -18
  earth.receiveShadow = true
  root.add(earth)

  // Elevated 3D campus island plinth (campus only, no external roads)
  const lawnShape = new THREE.Shape()
  const pts: Array<[number, number]> = [
    [320, 230],
    [1260, 230],
    [1310, 320],
    [1310, 870],
    [1180, 960],
    [420, 960],
    [320, 880],
  ]
  lawnShape.moveTo(pts[0][0] - WORLD_OFFSET_X, -(pts[0][1] - WORLD_OFFSET_Z))
  for (let i = 1; i < pts.length; i++) {
    lawnShape.lineTo(pts[i][0] - WORLD_OFFSET_X, -(pts[i][1] - WORLD_OFFSET_Z))
  }
  lawnShape.closePath()
  const campusBaseGeo = track(
    new THREE.ExtrudeGeometry(lawnShape, {
      depth: 16,
      bevelEnabled: true,
      bevelThickness: 2,
      bevelSize: 2,
      bevelSegments: 2,
    }),
  )
  const campusLawnMat = track(new THREE.MeshStandardMaterial({ color: '#376c34', roughness: 0.92 }))
  const campusSideMat = track(new THREE.MeshStandardMaterial({ color: '#283b2a', roughness: 0.95 }))
  const campusIsland = new THREE.Mesh(campusBaseGeo, [campusLawnMat, campusSideMat])
  campusIsland.rotation.x = -Math.PI / 2
  campusIsland.position.y = -16
  campusIsland.castShadow = true
  campusIsland.receiveShadow = true
  root.add(campusIsland)

  // Accent lawns
  const accentLawnMat = track(new THREE.MeshStandardMaterial({ color: '#427f3d', roughness: 0.9 }))
  const lawns: Array<[number, number, number, number]> = [
    [430, 552, 730, 68],
    [560, 266, 450, 26],
    [1018, 300, 160, 300],
    [430, 905, 300, 45],
  ]
  for (const [x, y, w, d] of lawns) {
    const m = new THREE.Mesh(track(new THREE.BoxGeometry(w, 0.3, d)), accentLawnMat)
    m.position.set(x + w / 2 - WORLD_OFFSET_X, 0.15, y + d / 2 - WORLD_OFFSET_Z)
    m.receiveShadow = true
    root.add(m)
  }

  // 2. Internal campus walkway & loop (external roads and urban blocks removed)
  const loopMat = track(new THREE.MeshStandardMaterial({ color: '#4d5762', roughness: 0.88 }))
  root.add(makeBox(359, 234, 882, 28, 0.45, loopMat, 0)) // top internal loop
  root.add(makeBox(359, 874, 882, 28, 0.45, loopMat, 0)) // bottom internal loop
  root.add(makeBox(359, 234, 28, 668, 0.45, loopMat, 0)) // left internal loop
  root.add(makeBox(1213, 234, 28, 668, 0.45, loopMat, 0)) // right internal loop
  root.add(makeBox(678, 226, 44, 24, 0.45, loopMat, 0)) // main gate entry apron

  const pathMat = track(new THREE.MeshStandardMaterial({ color: '#cfc1a9', roughness: 0.85 }))
  root.add(makeBox(650, 240, 100, 60, 0.7, pathMat, 0)) // gate plaza
  root.add(makeBox(692, 300, 16, 300, 0.7, pathMat, 0)) // main axis
  root.add(makeBox(614, 594, 86, 16, 0.7, pathMat, 0)) // padmabhushan spur
  root.add(makeBox(614, 594, 16, 26, 0.7, pathMat, 0))
  root.add(makeBox(700, 594, 408, 16, 0.7, pathMat, 0)) // sports spur
  root.add(makeBox(1092, 594, 16, 26, 0.7, pathMat, 0))
  root.add(makeBox(752, 648, 304, 14, 0.7, pathMat, 0)) // turf loop top
  root.add(makeBox(752, 843, 304, 14, 0.7, pathMat, 0)) // turf loop bottom
  root.add(makeBox(752, 648, 14, 209, 0.7, pathMat, 0)) // turf loop left
  root.add(makeBox(1041, 648, 14, 209, 0.7, pathMat, 0)) // turf loop right
  root.add(makeBox(823, 850, 14, 58, 0.7, pathMat, 0)) // south parking spur
  root.add(makeBox(430, 608, 730, 13, 0.7, pathMat, 0)) // lawn edge path

  // 4. Interactive Campus Buildings
  const registerBuilding = (id: string, group: THREE.Group) => {
    group.userData.buildingId = id
    group.traverse((child) => {
      child.userData.buildingId = id
    })
    buildingGroups.set(id, group)
    buildingMeshes.push(group)
    root.add(group)
  }

  // 4A. MAIN ACADEMIC BLOCK (CEVA, G+6)
  const cevalGroup = new THREE.Group()
  const cevaFacade = track(createFacadeTexture(7, '#dcd0ba', '#2e4a62'))
  const cevaSideMat = track(new THREE.MeshStandardMaterial({ map: cevaFacade, roughness: 0.72 }))
  const cevaRoofMat = track(new THREE.MeshStandardMaterial({ color: '#e5dac6', roughness: 0.78 }))
  const cevaMats = [cevaSideMat, cevaSideMat, cevaRoofMat, cevaSideMat, cevaSideMat, cevaSideMat]

  cevalGroup.add(makeBox(590, 300, 290, 240, 82, cevaMats, 0))
  cevalGroup.add(makeBox(900, 330, 100, 140, 66, cevaMats, 0))
  cevalGroup.add(makeBox(880, 380, 20, 40, 46, cevaMats, 0))

  // Rooftop parapets, glass skylights & AC chillers
  const parapetMat = track(new THREE.MeshStandardMaterial({ color: '#b8aa93', roughness: 0.8 }))
  const glassMat = track(new THREE.MeshStandardMaterial({ color: '#70a1b8', roughness: 0.2, metalness: 0.4 }))
  const acMat = track(new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.5, metalness: 0.3 }))
  cevalGroup.add(makeBox(594, 304, 282, 8, 4, parapetMat, 82))
  cevalGroup.add(makeBox(594, 528, 282, 8, 4, parapetMat, 82))
  cevalGroup.add(makeBox(630, 342, 90, 64, 7, glassMat, 82))
  cevalGroup.add(makeBox(924, 356, 52, 36, 6, glassMat, 66))
  cevalGroup.add(makeBox(612, 470, 16, 11, 6, acMat, 82))
  cevalGroup.add(makeBox(612, 488, 16, 11, 6, acMat, 82))
  cevalGroup.add(makeBox(842, 470, 16, 11, 6, acMat, 82))
  cevalGroup.add(makeBox(842, 488, 16, 11, 6, acMat, 82))
  // North & south entrance canopies
  const canopyMat = track(new THREE.MeshStandardMaterial({ color: '#f1e7d5', roughness: 0.65 }))
  cevalGroup.add(makeBox(682, 286, 36, 16, 12, canopyMat, 0))
  cevalGroup.add(makeBox(682, 540, 36, 15, 12, canopyMat, 0))
  registerBuilding('main-academic', cevalGroup)

  // 4B. PADMABHUSHAN BUILDING (3 stories)
  const padmaGroup = new THREE.Group()
  const padmaFacade = track(createFacadeTexture(3, '#d7cab4', '#334e68'))
  const padmaSideMat = track(new THREE.MeshStandardMaterial({ map: padmaFacade, roughness: 0.75 }))
  const padmaRoofMat = track(new THREE.MeshStandardMaterial({ color: '#dfd3be', roughness: 0.78 }))
  const padmaMats = [padmaSideMat, padmaSideMat, padmaRoofMat, padmaSideMat, padmaSideMat, padmaSideMat]
  padmaGroup.add(makeBox(560, 620, 160, 80, 48, padmaMats, 0))
  padmaGroup.add(makeBox(560, 700, 100, 60, 48, padmaMats, 0))
  padmaGroup.add(makeBox(588, 646, 42, 30, 5, glassMat, 48))
  padmaGroup.add(makeBox(610, 606, 36, 14, 10, canopyMat, 0))
  registerBuilding('padmabhushan', padmaGroup)

  // 4C. SPORTS COMPLEX & GYMNASIUM (Slate hall roof like @image.png)
  const sportsGroup = new THREE.Group()
  const sportsFacade = track(createFacadeTexture(2, '#828b96', '#243447'))
  const sportsSideMat = track(new THREE.MeshStandardMaterial({ map: sportsFacade, roughness: 0.75 }))
  const sportsRoofMat = track(new THREE.MeshStandardMaterial({ color: '#566270', roughness: 0.65, metalness: 0.25 }))
  const sportsMats = [sportsSideMat, sportsSideMat, sportsRoofMat, sportsSideMat, sportsSideMat, sportsSideMat]
  sportsGroup.add(makeBox(1060, 620, 120, 120, 48, sportsMats, 0))
  sportsGroup.add(makeBox(1080, 644, 80, 72, 7, glassMat, 48))
  sportsGroup.add(makeBox(1102, 606, 36, 14, 10, canopyMat, 0))
  registerBuilding('sports-complex', sportsGroup)

  // 4D. VASANTDADA PATIL TURF
  const turfGroup = new THREE.Group()
  const trackMat = track(new THREE.MeshStandardMaterial({ color: '#8f4332', roughness: 0.86 }))
  const turfTex = track(createTurfTexture())
  const turfMat = track(new THREE.MeshStandardMaterial({ map: turfTex, roughness: 0.8 }))
  turfGroup.add(makeBox(780, 670, 260, 170, 1.5, trackMat, 0))
  turfGroup.add(makeBox(800, 690, 220, 130, 2.2, turfMat, 0.2))
  // Mini 3D goal posts
  const goalMat = track(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 }))
  turfGroup.add(makeBox(797, 738, 4, 34, 9, goalMat, 2))
  turfGroup.add(makeBox(1019, 738, 4, 34, 9, goalMat, 2))
  registerBuilding('turf', turfGroup)

  // 4E. WEST & SOUTH PARKING
  const westParkGroup = new THREE.Group()
  const wpTex = track(createParkingTexture(2, 7))
  const wpMat = track(new THREE.MeshStandardMaterial({ map: wpTex, roughness: 0.86 }))
  westParkGroup.add(makeBox(430, 330, 130, 170, 0.9, wpMat, 0))
  westParkGroup.add(makeCar(446, 381, '#c96a52', 0))
  westParkGroup.add(makeCar(446, 433, '#3b82f6', 0))
  westParkGroup.add(makeCar(446, 485, '#e2e8f0', 0))
  westParkGroup.add(makeCar(522, 407, '#eab308', 0))
  westParkGroup.add(makeCar(522, 459, '#4d8c57', 0))
  registerBuilding('parking-west', westParkGroup)

  const southParkGroup = new THREE.Group()
  const spTex = track(createParkingTexture(1, 6))
  const spMat = track(new THREE.MeshStandardMaterial({ map: spTex, roughness: 0.86 }))
  southParkGroup.add(makeBox(760, 908, 140, 44, 0.9, spMat, 0))
  southParkGroup.add(makeCar(782, 930, '#e2e8f0', 0))
  southParkGroup.add(makeCar(806, 930, '#a5544d', 0))
  southParkGroup.add(makeCar(854, 930, '#3b82f6', 0))
  southParkGroup.add(makeCar(878, 930, '#eab308', 0))
  registerBuilding('parking-south', southParkGroup)

  // 4F. MAIN CAMPUS GATE
  const gateGroup = new THREE.Group()
  const pillarMat = track(new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.78 }))
  const capMat = track(new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.65 }))
  gateGroup.add(makeBox(674, 218, 9, 30, 18, pillarMat, 0))
  gateGroup.add(makeBox(717, 218, 9, 30, 18, pillarMat, 0))
  gateGroup.add(makeBox(671, 215, 15, 6, 4, capMat, 18))
  gateGroup.add(makeBox(714, 215, 15, 6, 4, capMat, 18))
  const boomMat = track(new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.45 }))
  const boom = makeBox(682, 232, 34, 3.5, 3.5, boomMat, 8)
  boom.rotation.y = 0.2
  gateGroup.add(boom)
  registerBuilding('main-gate', gateGroup)

  // 5. 3D Trees (all campus perimeter, central lawn, and buffers)
  const treeCoords: Array<[number, number, number]> = [
    [345, 300, 13], [345, 360, 11], [345, 440, 14], [345, 520, 12],
    [345, 600, 13], [345, 680, 11], [345, 760, 14], [345, 840, 12],
    [870, 270, 12], [915, 270, 10], [960, 270, 12], [1005, 270, 10],
    [1050, 270, 12], [1095, 270, 10], [1140, 270, 12], [1185, 270, 10],
    [1258, 320, 12], [1258, 390, 14], [1258, 460, 11], [1258, 530, 13],
    [1258, 600, 12], [1258, 670, 14], [1258, 740, 11], [1258, 810, 13],
    [480, 580, 10], [540, 580, 12], [620, 580, 10], [780, 580, 12],
    [860, 580, 10], [940, 580, 12], [1020, 580, 10], [1100, 580, 12],
    [540, 650, 11], [540, 705, 13], [540, 760, 10], [742, 645, 11],
    [742, 700, 12], [742, 755, 10], [580, 790, 10], [625, 790, 12],
    [670, 790, 10], [715, 790, 12], [752, 690, 10], [752, 790, 12],
    [1050, 690, 10], [1050, 790, 12], [1195, 600, 11], [1195, 760, 13],
    [450, 930, 11], [500, 930, 13], [550, 930, 10], [620, 930, 12],
    [690, 930, 11], [930, 930, 10], [980, 930, 12], [1030, 930, 10],
    [1080, 930, 13], [1130, 930, 10],
  ]
  treeCoords.forEach(([tx, ty, tr], idx) => {
    root.add(makeTree(tx, ty, tr, idx))
  })

  // 6. Dynamic 3D Route container
  const routeGroup = new THREE.Group()
  root.add(routeGroup)

  // 7. Red 3D User Location Pin ("You are here")
  const userPinGroup = new THREE.Group()
  const pinMat = track(new THREE.MeshStandardMaterial({ color: '#ef2323', roughness: 0.25, metalness: 0.15 }))
  const whiteMat = track(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 }))
  const ringMat = track(
    new THREE.MeshBasicMaterial({ color: '#ef2323', transparent: true, opacity: 0.78, side: THREE.DoubleSide }),
  )

  const pinCone = new THREE.Mesh(track(new THREE.ConeGeometry(13, 30, 20)), pinMat)
  pinCone.rotation.x = Math.PI
  pinCone.position.y = 19
  pinCone.castShadow = true

  const pinHead = new THREE.Mesh(track(new THREE.SphereGeometry(14, 24, 20)), pinMat)
  pinHead.position.y = 35
  pinHead.castShadow = true

  const pinCore = new THREE.Mesh(track(new THREE.CylinderGeometry(5.5, 5.5, 29, 18)), whiteMat)
  pinCore.rotation.x = Math.PI / 2
  pinCore.position.y = 35

  const userPinRing = new THREE.Mesh(track(new THREE.RingGeometry(16, 22, 32)), ringMat)
  userPinRing.rotation.x = -Math.PI / 2
  userPinRing.position.y = 1.6

  const baseDisc = new THREE.Mesh(
    track(new THREE.RingGeometry(8, 12, 28)),
    track(new THREE.MeshBasicMaterial({ color: '#b91c1c', side: THREE.DoubleSide })),
  )
  baseDisc.rotation.x = -Math.PI / 2
  baseDisc.position.y = 1.4

  userPinGroup.add(pinCone, pinHead, pinCore, userPinRing, baseDisc)
  userPinGroup.visible = false
  root.add(userPinGroup)

  return {
    root,
    buildingGroups,
    buildingMeshes,
    routeGroup,
    userPinGroup,
    userPinRing,
    disposables,
  }
}

export function getRouteMidpointSvg(points: [number, number][]): [number, number] | null {
  if (points.length === 0) return null
  if (points.length === 1) return points[0]
  let total = 0
  const lengths: number[] = []
  for (let i = 1; i < points.length; i++) {
    const len = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1])
    lengths.push(len)
    total += len
  }
  if (total === 0) return points[0]
  const half = total / 2
  let acc = 0
  for (let i = 0; i < lengths.length; i++) {
    const next = acc + lengths[i]
    if (next >= half) {
      const t = lengths[i] === 0 ? 0 : (half - acc) / lengths[i]
      return [
        points[i][0] + (points[i + 1][0] - points[i][0]) * t,
        points[i][1] + (points[i + 1][1] - points[i][1]) * t,
      ]
    }
    acc = next
  }
  return points[Math.floor(points.length / 2)]
}

export function rebuildRoute3D(routeGroup: THREE.Group, route: PlannedRoute | null) {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  while (routeGroup.children.length > 0) {
    const child = routeGroup.children[0]
    routeGroup.remove(child)
    child.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        geometries.add(node.geometry)
        if (Array.isArray(node.material)) node.material.forEach((m) => materials.add(m))
        else materials.add(node.material)
      }
    })
  }
  geometries.forEach((g) => g.dispose())
  materials.forEach((m) => m.dispose())

  if (!route || route.points.length === 0) return

  const worldPoints = route.points.map(([px, py]) => svgToWorld(px, py, 3.8))
  const startPt = worldPoints[0]
  const endPt = worldPoints[worldPoints.length - 1]

  if (worldPoints.length >= 2) {
    // Evenly spaced blue walking dots along every path segment (@image style)
    const dotCasingGeo = new THREE.CylinderGeometry(8.6, 8.6, 1.5, 20)
    const dotCasingMat = new THREE.MeshBasicMaterial({ color: '#1e1b4b' })
    const dotGeo = new THREE.CylinderGeometry(6.3, 6.3, 2.5, 20)
    const dotMat = new THREE.MeshStandardMaterial({
      color: '#3440f5',
      emissive: '#222ee0',
      emissiveIntensity: 0.45,
      roughness: 0.25,
    })

    const spacing = 22
    for (let i = 1; i < worldPoints.length; i++) {
      const a = worldPoints[i - 1]
      const b = worldPoints[i]
      const segLen = a.distanceTo(b)
      if (segLen < 4) continue
      const steps = Math.max(1, Math.floor(segLen / spacing))
      for (let s = 0; s <= steps; s++) {
        const t = s / steps
        // Leave clean breathing room for the white start dot and red end pin
        if (i === 1 && t * segLen < 16) continue
        if (i === worldPoints.length - 1 && (1 - t) * segLen < 18) continue
        const px = a.x + (b.x - a.x) * t
        const pz = a.z + (b.z - a.z) * t

        const casing = new THREE.Mesh(dotCasingGeo, dotCasingMat)
        casing.position.set(px, 3.3, pz)
        const dot = new THREE.Mesh(dotGeo, dotMat)
        dot.position.set(px, 3.9, pz)
        routeGroup.add(casing, dot)
      }
    }

    // White circular origin dot at route start
    const originBorder = new THREE.Mesh(
      new THREE.CylinderGeometry(12.5, 12.5, 1.8, 24),
      new THREE.MeshBasicMaterial({ color: '#0f172a' }),
    )
    originBorder.position.set(startPt.x, 3.6, startPt.z)
    const originFill = new THREE.Mesh(
      new THREE.CylinderGeometry(9.2, 9.2, 2.8, 24),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 }),
    )
    originFill.position.set(startPt.x, 4.1, startPt.z)
    routeGroup.add(originBorder, originFill)
  }

  // Red 3D destination pin at the arrival point
  const destPin = new THREE.Group()
  const destMat = new THREE.MeshStandardMaterial({ color: '#ef2323', roughness: 0.24, metalness: 0.14 })
  const destWhite = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 })
  const destCone = new THREE.Mesh(new THREE.ConeGeometry(12, 28, 20), destMat)
  destCone.rotation.x = Math.PI
  destCone.position.y = 17
  destCone.castShadow = true
  const destHead = new THREE.Mesh(new THREE.SphereGeometry(13, 24, 20), destMat)
  destHead.position.y = 32
  destHead.castShadow = true
  const destEye = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 27, 18), destWhite)
  destEye.rotation.x = Math.PI / 2
  destEye.position.y = 32
  const destHalo = new THREE.Mesh(
    new THREE.RingGeometry(11, 16, 28),
    new THREE.MeshBasicMaterial({ color: '#ef2323', side: THREE.DoubleSide, transparent: true, opacity: 0.78 }),
  )
  destHalo.rotation.x = -Math.PI / 2
  destHalo.position.y = 1.9
  destPin.add(destCone, destHead, destEye, destHalo)
  destPin.position.set(endPt.x, 1.2, endPt.z)
  routeGroup.add(destPin)
}
