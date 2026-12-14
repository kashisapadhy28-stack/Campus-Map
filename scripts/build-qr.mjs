#!/usr/bin/env node
/**
 * Phase 4 — build the QR wayfinding registry and its raster/vector assets.
 *
 * Every QR code is generated from the existing stable IDs only:
 *   buildings.json -> building.id
 *   indoor.json    -> floor.id / room.id
 * No new destinations, room positions or labels are created here.
 *
 * Usage:
 *   node scripts/build-qr.mjs
 *   node scripts/build-qr.mjs --base https://campus.example.edu
 *   QR_BASE_URL=https://campus.example.edu node scripts/build-qr.mjs
 *
 * The generated registry is public/data/qr-registry.json.
 * Run `npm run qr:verify` afterwards to decode every asset and check uniqueness.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import QRCode from 'qrcode'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const publicDir = path.join(root, 'public')
const qrDir = path.join(publicDir, 'qr')
const dataDir = path.join(publicDir, 'data')

const QR_STYLE = {
  errorCorrectionLevel: 'M',
  margin: 4,
  color: { dark: '#143d2c', light: '#fffdf8' },
}

const BUILDING_INSTRUCTION = 'Scan to explore this building'
const FLOOR_INSTRUCTION = 'Scan to open this floor directory'
const ROOM_INSTRUCTION = 'Scan for room details & floor map'
const CAMPUS_INSTRUCTION = 'Scan to open the campus map'

function hasFlag(name) {
  return process.argv.includes(`--${name}`)
}

function readArg(name) {
  const prefix = `--${name}=`
  const inline = process.argv.find((arg) => arg.startsWith(prefix))
  if (inline) return inline.slice(prefix.length)
  const index = process.argv.indexOf(`--${name}`)
  if (index >= 0) {
    const next = process.argv[index + 1]
    if (next && !next.startsWith('--')) return next
  }
  return undefined
}

const requireProductionBase = hasFlag('production') || hasFlag('require-base')

function normaliseBase(value) {
  const fallback = 'http://127.0.0.1:5173'
  const supplied = (value || process.env.QR_BASE_URL || '').trim()
  if (requireProductionBase && !supplied) {
    throw new Error(
      'Production QR export requires an explicit public base URL via --base <url> or QR_BASE_URL.',
    )
  }
  const raw = supplied || fallback
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  let parsed
  try {
    parsed = new URL(withProtocol)
  } catch {
    throw new Error(`Invalid base URL supplied for QR generation: "${raw}"`)
  }
  if (requireProductionBase) {
    if (parsed.protocol !== 'https:') {
      throw new Error(`Production QR base URL must use HTTPS (received "${parsed.href}").`)
    }
    if (/^(127\.0\.0\.1|localhost|0\.0\.0\.0)$/i.test(parsed.hostname)) {
      throw new Error(
        `Production QR base URL cannot point to localhost/loopback (received "${parsed.href}").`,
      )
    }
  }
  return withProtocol.replace(/\/+$/, '')
}

const baseUrl = normaliseBase(readArg('base'))
const isDevelopment = /^https?:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/i.test(baseUrl)

function absoluteUrl(pathname) {
  return `${baseUrl}${pathname.startsWith('/') ? pathname : `/${pathname}`}`
}

function assetPathFor(record) {
  if (record.kind === 'campus') return 'qr/campus/visitor'
  if (record.kind === 'building') return `qr/building/${record.buildingId}`
  if (record.kind === 'floor') return `qr/floor/${record.buildingId}/${record.floorId}`
  if (record.kind === 'room') return `qr/room/${record.buildingId}/${record.roomId}`
  throw new Error(`No asset path rule for QR kind: ${record.kind}`)
}

async function writeQr(relativeAssetBase, content) {
  const svgPath = path.join(publicDir, `${relativeAssetBase}.svg`)
  const pngPath = path.join(publicDir, `${relativeAssetBase}.png`)
  await mkdir(path.dirname(svgPath), { recursive: true })
  const svg = await QRCode.toString(content, {
    ...QR_STYLE,
    type: 'svg',
    width: 512,
  })
  await writeFile(svgPath, svg, 'utf8')
  await QRCode.toFile(pngPath, content, {
    ...QR_STYLE,
    type: 'png',
    width: 1024,
  })
  return {
    svg: `/${relativeAssetBase}.svg`,
    png: `/${relativeAssetBase}.png`,
  }
}

function verificationText(kind, status, hasPin) {
  if (kind === 'room') {
    if (hasPin) {
      return 'Room label located on the AICTE floor scan; the pin is a label anchor, not a walkable position.'
    }
    return 'No verified room pin exists. The QR opens the directory record only; no map marker is shown.'
  }
  if (kind === 'floor') {
    return 'Floor sheet is cropped from the AICTE architect plan. Individual room labels may still need verification.'
  }
  if (status === 'verified') {
    return 'Building identity and location confirmed in the supplied satellite screenshot.'
  }
  if (status === 'indicative') {
    return 'Indicative location only. Survey the footprint and entrance before printing or mounting QR signage.'
  }
  return 'Partial identification. Confirm the full name, function and entrance on site before mounting signage.'
}

function assertUnique(records) {
  const seenIds = new Set()
  const seenContent = new Set()
  const seenPaths = new Set()
  for (const record of records) {
    for (const [set, value, label] of [
      [seenIds, record.id, 'record id'],
      [seenContent, record.content, 'QR content'],
      [seenPaths, record.path, 'deep link path'],
    ]) {
      if (set.has(value)) {
        throw new Error(`Duplicate ${label}: ${value}`)
      }
      set.add(value)
    }
  }
}

async function main() {
  const buildings = JSON.parse(await readFile(path.join(dataDir, 'buildings.json'), 'utf8'))
  const indoor = JSON.parse(await readFile(path.join(dataDir, 'indoor.json'), 'utf8'))
  const campus = JSON.parse(await readFile(path.join(dataDir, 'campus.json'), 'utf8'))

  const floorByBuilding = new Map()
  if (indoor?.floors?.length) {
    floorByBuilding.set(indoor.buildingId, indoor.floors)
  }

  const records = []

  // Campus / visitor board -------------------------------------------------
  const campusPath = '/?src=qr&visitor=1'
  records.push({
    id: 'qr-campus-visitor',
    kind: 'campus',
    targetId: campus.id,
    buildingId: null,
    floorId: null,
    roomId: null,
    label: campus.name,
    shortLabel: campus.shortName,
    subtitle: 'Visitor information',
    status: 'verified',
    instruction: CAMPUS_INSTRUCTION,
    verification: 'Campus identity, address and contact are taken from campus.json.',
    path: campusPath,
    content: absoluteUrl(campusPath),
    asset: null,
    tags: ['visitor', 'campus map', 'welcome'],
  })

  // Buildings --------------------------------------------------------------
  for (const place of buildings.buildings) {
    const pathValue = `/?building=${encodeURIComponent(place.id)}&src=qr`
    const content = absoluteUrl(pathValue)
    const hasIndoor = floorByBuilding.has(place.id)
    records.push({
      id: `qr-building-${place.id}`,
      kind: 'building',
      targetId: place.id,
      buildingId: place.id,
      floorId: null,
      roomId: null,
      label: place.name,
      shortLabel: place.shortName,
      subtitle:
        place.confidence === 'verified'
          ? 'Verified building entrance board'
          : place.confidence === 'indicative'
            ? 'Indicative location — verify before printing'
            : 'Partially identified — verify before printing',
      status: place.confidence,
      instruction: BUILDING_INSTRUCTION,
      verification: verificationText('building', place.confidence, false),
      path: pathValue,
      content,
      asset: null,
      abbr: place.abbr,
      category: place.category,
      departments: place.departments,
      facilities: place.facilities,
      entranceCount: place.entrances.length,
      floorCount: place.floors.length,
      floors: place.floors,
      hasIndoor,
      tags: [place.abbr, place.shortName, place.category, ...place.keywords].map((tag) => tag.toLowerCase()),
    })
  }

  // Floors and rooms -------------------------------------------------------
  for (const [buildingId, floors] of floorByBuilding) {
    const place = buildings.buildings.find((entry) => entry.id === buildingId)
    if (!place) continue

    for (const floor of floors) {
      const pathValue = `/?building=${encodeURIComponent(buildingId)}&floor=${encodeURIComponent(floor.id)}&src=qr`
      const content = absoluteUrl(pathValue)
      records.push({
        id: `qr-floor-${buildingId}-${floor.id}`,
        kind: 'floor',
        targetId: `${buildingId}/${floor.id}`,
        buildingId,
        floorId: floor.id,
        roomId: null,
        label: `${place.shortName} · ${floor.label} floor`,
        shortLabel: `${floor.shortLabel} floor`,
        subtitle: `${floor.roomCount} rooms · ${floor.pinnedCount} mapped pins`,
        status: 'verified',
        instruction: FLOOR_INSTRUCTION,
        verification: verificationText('floor', 'verified', false),
        path: pathValue,
        content,
        asset: null,
        floorLabel: floor.label,
        shortFloorLabel: floor.shortLabel,
        level: floor.level,
        roomCount: floor.roomCount,
        pinnedCount: floor.pinnedCount,
        verifiedCount: floor.verifiedCount,
        note: floor.note,
        planSvg: `/maps/floor-${floor.id}.svg`,
        needsVerification: floor.needsVerification,
        tags: [`${floor.label} floor`, floor.shortLabel, place.shortName].map((tag) => tag.toLowerCase()),
      })

      for (const room of floor.rooms) {
        const roomPath = `/?building=${encodeURIComponent(buildingId)}&floor=${encodeURIComponent(floor.id)}&room=${encodeURIComponent(room.id)}&src=qr`
        const roomContent = absoluteUrl(roomPath)
        records.push({
          id: `qr-room-${buildingId}-${room.id}`,
          kind: 'room',
          targetId: room.id,
          buildingId,
          floorId: floor.id,
          roomId: room.id,
          label: room.number ? `${room.number} · ${room.name}` : room.name,
          shortLabel: room.number ?? room.name,
          subtitle: `${place.shortName} · ${floor.label} floor · ${room.categoryLabel}`,
          status: room.confidence,
          instruction: ROOM_INSTRUCTION,
          verification: verificationText('room', room.confidence, room.hasPin),
          path: roomPath,
          content: roomContent,
          asset: null,
          number: room.number,
          name: room.name,
          categoryLabel: room.categoryLabel,
          area: room.area,
          hasPin: room.hasPin,
          note: room.note,
          floorLabel: floor.label,
          tags: [room.number, room.name, room.categoryLabel, place.shortName].filter(Boolean).map((tag) => tag.toLowerCase()),
        })
      }
    }
  }

  assertUnique(records)

  const buildingsTotal = records.filter((record) => record.kind === 'building').length
  const buildingsVerified = records.filter(
    (record) => record.kind === 'building' && record.status === 'verified',
  ).length
  const floorsTotal = records.filter((record) => record.kind === 'floor').length
  const roomsTotal = records.filter((record) => record.kind === 'room').length
  const roomsPinned = records.filter((record) => record.kind === 'room' && record.hasPin).length
  const roomsVerified = records.filter(
    (record) => record.kind === 'room' && record.status === 'verified',
  ).length
  const markedUnverified = records.filter((record) => record.status !== 'verified').length

  const registry = {
    version: 1,
    phase: 'Phase 4',
    title: 'PVPPCOE Campus Navigator QR registry',
    generatedAt: new Date().toISOString(),
    baseUrl,
    environment: isDevelopment ? 'development' : 'deployment',
    generator: 'scripts/build-qr.mjs',
    registryPath: '/data/qr-registry.json',
    signagePath: '/?page=signage',
    adminPath: '/?page=qr',
    note:
      'Static deep links only. Re-run npm run qr:build with the deployed base URL before printing production signage.',
    counts: {
      total: records.length,
      buildings: buildingsTotal,
      buildingsVerified,
      buildingsMarked: buildingsTotal - buildingsVerified,
      floors: floorsTotal,
      rooms: roomsTotal,
      roomsPinned,
      roomsVerified,
      roomsMarked: roomsTotal - roomsVerified,
      markedUnverified,
    },
    instructions: {
      building: BUILDING_INSTRUCTION,
      floor: FLOOR_INSTRUCTION,
      room: ROOM_INSTRUCTION,
      campus: CAMPUS_INSTRUCTION,
    },
    records,
  }

  await rm(qrDir, { recursive: true, force: true })
  await mkdir(qrDir, { recursive: true })

  // Generate all assets after the directory is cleared so stale QR codes can
  // never survive a data change.
  const withAssets = []
  for (const record of records) {
    const relative = record.asset?.svg ?? assetPathFor(record)
    record.asset = await writeQr(relative, record.content)
    withAssets.push(record)
  }
  registry.records = withAssets

  await writeFile(
    path.join(dataDir, 'qr-registry.json'),
    `${JSON.stringify(registry, null, 2)}\n`,
    'utf8',
  )

  console.log(`QR registry written with ${records.length} records.`)
  console.log(`  base URL: ${baseUrl}`)
  console.log(`  buildings: ${buildingsTotal} (${buildingsVerified} verified)`)
  console.log(`  floors: ${floorsTotal}`)
  console.log(`  rooms: ${roomsTotal} (${roomsPinned} pinned, ${roomsVerified} verified labels)`)
  console.log(`  assets: public/qr`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
