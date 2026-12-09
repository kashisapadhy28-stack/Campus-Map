import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { crops, floors, verificationNotes } from './indoor-source.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const baseDir = path.join(root, 'public', 'maps', 'base')
const mapDir = path.join(root, 'public', 'maps')
const dataDir = path.join(root, 'public', 'data')

const categoryColors = {
  classroom: '#1d4ed8',
  lab: '#0f766e',
  tutorial: '#0891b2',
  workshop: '#b45309',
  studio: '#c2410c',
  office: '#6d28d9',
  admin: '#7e22ce',
  faculty: '#be185d',
  amenity: '#b91c1c',
  library: '#0369a1',
  circulation: '#475569',
  utility: '#64748b',
  other: '#57534e',
}

const categoryLabels = {
  classroom: 'Classroom',
  lab: 'Laboratory',
  tutorial: 'Tutorial room',
  workshop: 'Workshop',
  studio: 'Studio / hall',
  office: 'Office',
  admin: 'Administration',
  faculty: 'Faculty room',
  amenity: 'Amenity',
  library: 'Library',
  circulation: 'Circulation',
  utility: 'Utility',
  other: 'Other',
}

const slugify = (value) =>
  value
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const escapeXml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const indoor = {
  buildingId: 'main-academic',
  buildingName: 'Main Academic Block',
  source: {
    document: 'AICTE Architect Plan.pdf',
    approval: 'CE/2828/BPES/AL',
    completionPlan: '23.03.2017',
    architect: 'Pravin M. Gajeralwar · CA/78/4824 · BMC-G/87',
    note:
      'Floor plans are cropped directly from the AICTE architect plan scan. Geometry is not redrawn, so walls, corridors and stairs keep their original positions. Round markers are label-anchored room hotspots.',
  },
  generatedFrom: 'scripts/indoor-source.mjs',
  floors: [],
}

for (const floor of floors) {
  const crop = crops[floor.id]
  const imagePath = path.join(baseDir, floor.image)
  if (!fs.existsSync(imagePath)) throw new Error(`Missing base image: ${imagePath}`)
  const imageBase64 = fs.readFileSync(imagePath).toString('base64')

  const rooms = []
  const usedIds = new Set()
  for (const room of floor.rooms) {
    let id = `${floor.id}-${slugify(room.number || room.name)}`
    let suffix = 2
    while (usedIds.has(id)) id = `${floor.id}-${slugify(room.number || room.name)}-${suffix++}`
    usedIds.add(id)

    let x = null
    let y = null
    if (room.anchor) {
      x = Math.round(room.anchor[0] - crop.x)
      y = Math.round(room.anchor[1] - crop.y)
      if (x < 0 || y < 0 || x > crop.w || y > crop.h) {
        throw new Error(`${room.name} anchor is outside the ${floor.id} crop`)
      }
    }

    rooms.push({
      id,
      number: room.number,
      name: room.name,
      category: room.category,
      categoryLabel: categoryLabels[room.category] ?? room.category,
      color: categoryColors[room.category] ?? categoryColors.other,
      area: room.area ?? null,
      confidence: room.confidence ?? (room.anchor ? 'verified' : 'partial'),
      note: room.note ?? null,
      x,
      y,
      hasPin: x !== null && y !== null,
    })
  }

  const pins = rooms
    .filter((room) => room.hasPin)
    .map((room) => {
      const label = escapeXml(
        `Room ${room.number ? `${room.number}, ` : ''}${room.name}, ${floor.label} floor`,
      )
      return `    <g class="indoor-room" data-room-id="${room.id}" data-number="${escapeXml(
        room.number ?? '',
      )}" data-category="${room.category}" tabindex="0" role="button" aria-label="${label}" style="--room-color:${room.color}">
      <circle class="indoor-room__hit" cx="${room.x}" cy="${room.y}" r="20"/>
      <circle class="indoor-room__halo" cx="${room.x}" cy="${room.y}" r="9"/>
      <circle class="indoor-room__dot" cx="${room.x}" cy="${room.y}" r="4.4"/>
      <title>${label}</title>
    </g>`
    })
    .join('\n')

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${crop.w} ${crop.h}" data-floor="${floor.id}" role="img" aria-labelledby="floor-title">
  <title id="floor-title">${escapeXml(floor.label)} floor plan — ${indoor.buildingName}, traced from the AICTE architect plan</title>
  <rect width="${crop.w}" height="${crop.h}" fill="#fbfaf5"/>
  <image x="0" y="0" width="${crop.w}" height="${crop.h}" preserveAspectRatio="none" xlink:href="data:image/jpeg;base64,${imageBase64}"/>
  <g class="indoor-rooms">
${pins}
  </g>
</svg>
`

  fs.writeFileSync(path.join(mapDir, `floor-${floor.id}.svg`), svg)

  const verified = rooms.filter((room) => room.confidence === 'verified').length
  indoor.floors.push({
    id: floor.id,
    label: floor.label,
    shortLabel: floor.shortLabel,
    level: floor.level,
    svg: `maps/floor-${floor.id}.svg`,
    note: floor.note,
    imageWidth: crop.w,
    imageHeight: crop.h,
    sourcePage: crop.page,
    roomCount: rooms.length,
    pinnedCount: rooms.filter((room) => room.hasPin).length,
    verifiedCount: verified,
    needsVerification: verificationNotes[floor.id] ?? [],
    rooms,
  })

  console.log(
    `${floor.id.padEnd(7)} ${String(rooms.length).padStart(2)} rooms · ${rooms.filter((room) => room.hasPin).length} pins · ${Math.round(svg.length / 1024)} KB`,
  )
}

fs.mkdirSync(dataDir, { recursive: true })
fs.writeFileSync(path.join(dataDir, 'indoor.json'), `${JSON.stringify(indoor, null, 2)}\n`)
console.log(`\nWrote public/data/indoor.json (${indoor.floors.length} floors)`)
