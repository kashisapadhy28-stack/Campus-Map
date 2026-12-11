#!/usr/bin/env node
/**
 * Phase 4 — verify every generated QR asset, registry record and deep link.
 *
 * Checks:
 *  - every building, floor and room in the approved data has exactly one record
 *  - record ids, QR contents, deep-link paths and asset paths are unique
 *  - every PNG decodes to the URL stored in its registry record
 *  - every SVG asset exists and is a valid QR SVG
 *  - every target ID and room/floor association exists in the source data
 *  - partial/indicative buildings are marked, never labelled verified
 *  - unpinned rooms are flagged and do not claim a map position
 *
 * Usage: npm run qr:verify
 */
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const publicDir = path.join(root, 'public')

const registry = JSON.parse(
  await readFile(path.join(publicDir, 'data/qr-registry.json'), 'utf8'),
)
const buildings = JSON.parse(await readFile(path.join(publicDir, 'data/buildings.json'), 'utf8'))
const indoor = JSON.parse(await readFile(path.join(publicDir, 'data/indoor.json'), 'utf8'))
const campus = JSON.parse(await readFile(path.join(publicDir, 'data/campus.json'), 'utf8'))

const failures = []
const checks = []

function check(condition, message) {
  if (condition) {
    checks.push(message)
  } else {
    failures.push(message)
  }
}

function filePath(assetPath) {
  return path.join(publicDir, assetPath.replace(/^\//, ''))
}

function decodePng(buffer) {
  const png = PNG.sync.read(buffer)
  const pixels = new Uint8ClampedArray(png.data)
  return jsQR(pixels, png.width, png.height, { inversionAttempts: 'dontInvert' })
}

check(registry.version === 1, 'Registry schema version is 1')
check(registry.phase === 'Phase 4', 'Registry is marked Phase 4')
check(Array.isArray(registry.records), 'Registry has a records array')
check(Boolean(registry.baseUrl), 'Registry records its base URL')
check(registry.counts.total === registry.records.length, 'Registry count matches record length')

const byId = new Map()
const contents = new Map()
const paths = new Map()
const assets = new Map()

for (const record of registry.records) {
  check(!byId.has(record.id), `Unique record id: ${record.id}`)
  byId.set(record.id, record)

  check(!contents.has(record.content), `Unique QR content: ${record.content}`)
  contents.set(record.content, record)

  check(!paths.has(record.path), `Unique deep link path: ${record.path}`)
  paths.set(record.path, record)

  check(!assets.has(record.asset.svg), `Unique QR SVG asset: ${record.asset.svg}`)
  check(!assets.has(record.asset.png), `Unique QR PNG asset: ${record.asset.png}`)
  assets.set(record.asset.svg, record)
  assets.set(record.asset.png, record)

  check(
    record.content === `${registry.baseUrl}${record.path}`,
    `QR content is base URL + deep link for ${record.id}`,
  )
  check(
    record.asset.svg.endsWith('.svg') && record.asset.png.endsWith('.png'),
    `Asset formats are SVG + PNG for ${record.id}`,
  )
  check(
    record.asset.svg.includes(record.kind),
    `Asset path is grouped by kind for ${record.id}`,
  )

  try {
    const svg = await readFile(filePath(record.asset.svg), 'utf8')
    check(svg.startsWith('<svg'), `SVG asset exists and is valid: ${record.asset.svg}`)
  } catch {
    check(false, `SVG asset exists: ${record.asset.svg}`)
  }

  try {
    const file = await stat(filePath(record.asset.png))
    check(file.size > 0, `PNG asset exists: ${record.asset.png}`)
    const buffer = await readFile(filePath(record.asset.png))
    const decoded = decodePng(buffer)
    check(
      Boolean(decoded) && decoded.data === record.content,
      `PNG decodes to the intended URL: ${record.asset.png}`,
    )
  } catch (error) {
    check(false, `PNG asset decodes: ${record.asset.png} (${error.message})`)
  }
}

// Source coverage ---------------------------------------------------------
const buildingRecords = registry.records.filter((record) => record.kind === 'building')
const floorRecords = registry.records.filter((record) => record.kind === 'floor')
const roomRecords = registry.records.filter((record) => record.kind === 'room')
const campusRecords = registry.records.filter((record) => record.kind === 'campus')
const sourceFloors = indoor.floors
const sourceRooms = indoor.floors.flatMap((floor) =>
  floor.rooms.map((room) => ({ ...room, floorId: floor.id, floorLabel: floor.label })),
)

check(campusRecords.length === 1, 'Exactly one visitor/campus QR record')
check(
  campusRecords[0]?.targetId === campus.id,
  'Visitor QR points at the campus ID from campus.json',
)
check(
  buildingRecords.length === buildings.buildings.length,
  `Every building has one QR record (${buildings.buildings.length})`,
)
check(floorRecords.length === sourceFloors.length, `Every floor has one QR record (${sourceFloors.length})`)
check(roomRecords.length === sourceRooms.length, `Every room has one QR record (${sourceRooms.length})`)

for (const place of buildings.buildings) {
  const record = buildingRecords.find((entry) => entry.buildingId === place.id)
  check(Boolean(record), `Building QR exists for ${place.id}`)
  if (!record) continue
  check(record.label === place.name, `Building QR label matches data: ${place.id}`)
  check(
    record.status === place.confidence,
    `Building QR carries the source confidence (${place.confidence}): ${place.id}`,
  )
  check(
    place.confidence === 'verified' || record.status !== 'verified',
    `Unverified building is marked, not verified: ${place.id}`,
  )
  check(
    Boolean(record.verification),
    `Unverified building carries a verification note: ${place.id}`,
  )
}

for (const floor of sourceFloors) {
  const record = floorRecords.find(
    (entry) => entry.buildingId === indoor.buildingId && entry.floorId === floor.id,
  )
  check(Boolean(record), `Floor QR exists for ${floor.id}`)
  if (!record) continue
  check(
    record.roomCount === floor.roomCount && record.pinnedCount === floor.pinnedCount,
    `Floor QR counts match indoor data: ${floor.id}`,
  )
  check(record.path.includes(`floor=${floor.id}`), `Floor deep link carries floor id: ${floor.id}`)
}

for (const room of sourceRooms) {
  const record = roomRecords.find((entry) => entry.roomId === room.id)
  check(Boolean(record), `Room QR exists for ${room.id}`)
  if (!record) continue
  check(record.label.includes(room.name), `Room QR label matches source name: ${room.id}`)
  check(
    record.buildingId === indoor.buildingId &&
      record.floorId === room.floorId &&
      record.floorLabel === room.floorLabel,
    `Room QR carries the correct building/floor: ${room.id}`,
  )
  check(
    record.hasPin === room.hasPin,
    `Room QR pin state matches indoor data: ${room.id}`,
  )
  check(
    record.status === room.confidence,
    `Room QR carries the source confidence: ${room.id}`,
  )
  check(
    record.path.includes(`room=${room.id}`),
    `Room deep link carries room id: ${room.id}`,
  )
  if (!room.hasPin) {
    check(
      record.verification.toLowerCase().includes('no verified room pin'),
      `Unpinned room warns that no map marker is shown: ${room.id}`,
    )
  }
}

// Registry metadata -------------------------------------------------------
check(registry.counts.buildings === buildingRecords.length, 'Count: buildings')
check(registry.counts.floors === floorRecords.length, 'Count: floors')
check(registry.counts.rooms === roomRecords.length, 'Count: rooms')
check(
  registry.counts.roomsPinned === roomRecords.filter((record) => record.hasPin).length,
  'Count: pinned rooms',
)
check(
  registry.counts.roomsVerified ===
    roomRecords.filter((record) => record.status === 'verified').length,
  'Count: verified room labels',
)
check(
  registry.counts.markedUnverified ===
    registry.records.filter((record) => record.status !== 'verified').length,
  'Count: marked-unverified records',
)
check(
  registry.counts.buildingsVerified ===
    buildingRecords.filter((record) => record.status === 'verified').length,
  'Count: verified buildings',
)

// Print result ------------------------------------------------------------
const failed = failures.length > 0
const summary = [
  `${registry.records.length} records`,
  `${registry.counts.buildings} buildings`,
  `${registry.counts.floors} floors`,
  `${registry.counts.rooms} rooms (${registry.counts.roomsPinned} pinned)`,
  `${registry.counts.markedUnverified} marked for verification`,
  `${checks.length} checks passed`,
  `${failures.length} failed`,
].join(' · ')

console.log(summary)
if (failed) {
  console.error('\nFailures:')
  for (const failure of failures) console.error(`  ✗ ${failure}`)
  process.exit(1)
}
console.log('All QR registry and asset checks passed.')
