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

function createRoadLabelTexture(text: string, width = 1024, height = 128, vertical = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#333b46'
  ctx.fillRect(0, 0, width, height)

  // Subtle asphalt grain
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)'
    ctx.fillRect(Math.random() * width, Math.random() * height, 2, 2)
  }

  // White dashed lane dividers
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)'
  ctx.lineWidth = vertical ? 3 : 4
  ctx.setLineDash([36, 26])
  if (vertical) {
    ctx.beginPath()
    ctx.moveTo(width / 2, 0)
    ctx.lineTo(width / 2, height)
    ctx.stroke()
  } else {
    ctx.beginPath()
    ctx.moveTo(0, height * 0.34)
    ctx.lineTo(width, height * 0.34)
    ctx.moveTo(0, height * 0.66)
    ctx.lineTo(width, height * 0.66)
    ctx.stroke()
  }

  ctx.setLineDash([])
  ctx.save()
  ctx.fillStyle = 'rgba(248, 250, 252, 0.92)'
  ctx.font = '800 32px "Plus Jakarta Sans", "Segoe UI", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (vertical) {
    ctx.translate(width / 2, height / 2)
    ctx.rotate(-Math.PI / 2)
    ctx.fillText(text, 0, 0)
  } else {
    ctx.fillText(text, width / 2, height * 0.52)
  }
  ctx.restore()

  const tex = new THREE.CanvasTexture(canvas)
  tex.anisotropy = 4
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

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

  // 1. Continuous outer ground plane (eliminates any dead background bars)
  const earthMat = track(new THREE.MeshStandardMaterial({ color: '#243a25', roughness: 0.96 }))
  const earth = new THREE.Mesh(track(new THREE.PlaneGeometry(5200, 5200)), earthMat)
  earth.rotation.x = -Math.PI / 2
  earth.position.y = -0.4
  earth.receiveShadow = true
  root.add(earth)

  // Campus boundary lawn polygon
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
  const campusLawnGeo = track(new THREE.ShapeGeometry(lawnShape))
  const campusLawnMat = track(new THREE.MeshStandardMaterial({ color: '#376c34', roughness: 0.92 }))
  const campusLawn = new THREE.Mesh(campusLawnGeo, campusLawnMat)
  campusLawn.rotation.x = -Math.PI / 2
  campusLawn.position.y = 0.05
  campusLawn.receiveShadow = true
  root.add(campusLawn)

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

  // 2. Surrounding highways & streets
  const hwyTex = track(createRoadLabelTexture('EASTERN EXPRESS HIGHWAY', 1024, 128, false))
  const hwyMat = track(new THREE.MeshStandardMaterial({ map: hwyTex, roughness: 0.85 }))
  const hwy = new THREE.Mesh(track(new THREE.BoxGeometry(3600, 0.5, 90)), hwyMat)
  hwy.position.set(0, 0.15, 63 - WORLD_OFFSET_Z)
  hwy.receiveShadow = true
  root.add(hwy)

  const curbMat = track(new THREE.MeshStandardMaterial({ color: '#9ca396', roughness: 0.9 }))
  root.add(makeBox(-1000, 108, 3600, 14, 1.4, curbMat, 0))
  root.add(makeBox(-1000, 166, 3600, 12, 1.4, curbMat, 0))

  const svcTex = track(createRoadLabelTexture('CHUNABHATTI SERVICE ROAD', 1024, 96, false))
  const svcMat = track(new THREE.MeshStandardMaterial({ map: svcTex, roughness: 0.86 }))
  const svc = new THREE.Mesh(track(new THREE.BoxGeometry(3600, 0.5, 44)), svcMat)
  svc.position.set(0, 0.15, 144 - WORLD_OFFSET_Z)
  svc.receiveShadow = true
  root.add(svc)

  const eastRdTex = track(createRoadLabelTexture('SION – CHUNABHATTI ROAD', 128, 1024, true))
  const eastRdMat = track(new THREE.MeshStandardMaterial({ map: eastRdTex, roughness: 0.86 }))
  const eastRd = new THREE.Mesh(track(new THREE.BoxGeometry(72, 0.55, 2600)), eastRdMat)
  eastRd.position.set(1376 - WORLD_OFFSET_X, 0.18, 0)
  eastRd.receiveShadow = true
  root.add(eastRd)

  root.add(makeBox(1322, -800, 18, 2600, 1.3, curbMat, 0))
  root.add(makeBox(1412, -800, 18, 2600, 1.3, curbMat, 0))

  const roadMat = track(new THREE.MeshStandardMaterial({ color: '#424b57', roughness: 0.88 }))
  root.add(makeBox(286, 178, 30, 1600, 0.45, roadMat, 0))

  // Highway vehicles for realistic aerial feel
  const hwyCars: Array<[number, number, string, number]> = [
    [220, 44, '#e2e8f0', Math.PI / 2],
    [410, 68, '#dc2626', Math.PI / 2],
    [640, 38, '#2563eb', Math.PI / 2],
    [880, 90, '#eab308', Math.PI / 2],
    [1120, 42, '#f8fafc', Math.PI / 2],
    [1376, 360, '#cbd5e1', 0],
    [1392, 620, '#3b82f6', 0],
    [1362, 790, '#f97316', 0],
  ]
  for (const [cx, cy, c, rot] of hwyCars) {
    root.add(makeCar(cx, cy, c, rot))
  }

  // Campus loop road & gate plaza
  const loopMat = track(new THREE.MeshStandardMaterial({ color: '#46505c', roughness: 0.88 }))
  root.add(makeBox(359, 229, 882, 32, 0.45, loopMat, 0)) // top
  root.add(makeBox(359, 874, 882, 32, 0.45, loopMat, 0)) // bottom
  root.add(makeBox(359, 229, 32, 677, 0.45, loopMat, 0)) // left
  root.add(makeBox(1209, 229, 32, 677, 0.45, loopMat, 0)) // right
  root.add(makeBox(678, 176, 44, 72, 0.45, loopMat, 0)) // gate driveway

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

  // Crosswalk stripes at Chunabhatti Service Road
  const stripeMat = track(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 }))
  for (const sx of [682, 696, 710]) {
    root.add(makeBox(sx, 132, 8, 34, 0.75, stripeMat, 0))
  }

  // 3. Surrounding urban context blocks
  const ctxWallTex = track(createFacadeTexture(4, '#6e7782', '#3a4654'))
  const ctxRoofMat = track(new THREE.MeshStandardMaterial({ color: '#848e98', roughness: 0.88 }))
  const ctxSideMat = track(new THREE.MeshStandardMaterial({ map: ctxWallTex, roughness: 0.85 }))
  const ctxMaterials = [ctxSideMat, ctxSideMat, ctxRoofMat, ctxSideMat, ctxSideMat, ctxSideMat]

  const westBlocks: Array<[number, number, number, number, number]> = [
    [38, 214, 112, 82, 36],
    [166, 214, 106, 82, 42],
    [38, 318, 112, 88, 34],
    [166, 318, 106, 88, 48],
    [38, 432, 112, 76, 38],
    [166, 432, 106, 76, 32],
    [38, 532, 112, 88, 44],
    [166, 532, 106, 88, 36],
    [38, 650, 112, 82, 30],
    [166, 650, 106, 82, 40],
    [38, 758, 112, 92, 46],
    [166, 758, 106, 92, 35],
    [1454, 118, 128, 112, 68],
    [1454, 610, 118, 96, 34],
  ]
  for (const [bx, by, bw, bd, bh] of westBlocks) {
    root.add(makeBox(bx, by, bw, bd, bh, ctxMaterials, 0))
  }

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
    [1080, 930, 13], [1130, 930, 10], [24, 300, 11], [24, 430, 13],
    [24, 560, 10], [24, 690, 12], [24, 820, 11], [24, 920, 13],
    [1438, 340, 11], [1438, 470, 13], [1438, 540, 10], [1438, 800, 12],
    [1438, 900, 10],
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

export function rebuildRoute3D(routeGroup: THREE.Group, route: PlannedRoute | null) {
  while (routeGroup.children.length > 0) {
    const child = routeGroup.children[0]
    routeGroup.remove(child)
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose()
      if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose())
      else child.material.dispose()
    }
  }
  if (!route || route.points.length < 2) return

  const worldPoints = route.points.map(([px, py]) => svgToWorld(px, py, 5.5))
  const curve = new THREE.CatmullRomCurve3(worldPoints, false, 'catmullrom', 0.08)

  // Glowing white casing underneath + vibrant blue route tube on top
  const casingMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })
  const casingMesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, Math.max(24, worldPoints.length * 10), 5.6, 10, false),
    casingMat,
  )
  casingMesh.position.y = -0.8
  routeGroup.add(casingMesh)

  const blueMat = new THREE.MeshStandardMaterial({
    color: route.verified ? '#2563eb' : '#3b82f6',
    emissive: '#1d4ed8',
    emissiveIntensity: 0.45,
    roughness: 0.25,
  })
  const tubeMesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, Math.max(24, worldPoints.length * 10), 3.7, 12, false),
    blueMat,
  )
  routeGroup.add(tubeMesh)

  // Start & arrival spheres
  const startPt = worldPoints[0]
  const endPt = worldPoints[worldPoints.length - 1]
  const startMarker = new THREE.Mesh(
    new THREE.SphereGeometry(7, 16, 16),
    new THREE.MeshStandardMaterial({ color: '#1d4ed8', emissive: '#1e40af', emissiveIntensity: 0.4 }),
  )
  startMarker.position.copy(startPt)
  routeGroup.add(startMarker)

  const endMarker = new THREE.Mesh(
    new THREE.SphereGeometry(9, 18, 18),
    new THREE.MeshStandardMaterial({ color: '#2563eb', emissive: '#3b82f6', emissiveIntensity: 0.6 }),
  )
  endMarker.position.copy(endPt)
  routeGroup.add(endMarker)

  const endHalo = new THREE.Mesh(
    new THREE.RingGeometry(13, 18, 28),
    new THREE.MeshBasicMaterial({ color: '#60a5fa', side: THREE.DoubleSide, transparent: true, opacity: 0.85 }),
  )
  endHalo.rotation.x = -Math.PI / 2
  endHalo.position.set(endPt.x, 1.9, endPt.z)
  routeGroup.add(endHalo)
}
