import { useMemo, useState } from 'react'
import type { IndoorFloor, IndoorRoom } from '../types'
import type { Floor3DConfig, FloorRoomAnchor } from '../lib/indoorFloor3dScene'
import type { GroundRouteResult } from '../lib/indoorRouting'
import { Icon } from './Icon'

interface IndoorOrientationBoardProps {
  floor: IndoorFloor
  floors: IndoorFloor[]
  config: Floor3DConfig
  selectedRoomId: string | null
  indoorStartId?: string | null
  indoorRoute?: GroundRouteResult | null
  onSelectRoom: (room: IndoorRoom) => void
  onFloorChange: (floorId: string) => void
  onExit: () => void
  onShow3d: () => void
}

const FALLBACK_CATEGORIES: Array<{ match: string; label: string; color: string }> = [
  { match: 'toilet', label: 'Amenity', color: '#0d9488' },
  { match: 'washroom', label: 'Amenity', color: '#0d9488' },
  { match: 'corridor', label: 'Circulation', color: '#475569' },
  { match: 'lobby', label: 'Circulation', color: '#475569' },
  { match: 'open-to-sky', label: 'Other', color: '#57534e' },
]

function hexToRgb(hex: string) {
  const raw = hex.replace('#', '')
  const value = raw.length === 3 ? raw.split('').map((part) => part + part).join('') : raw
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  }
}

/** Soft block fill mixed with paper, so the category still reads at a glance. */
function pastel(hex: string, amount = 0.54) {
  const { r, g, b } = hexToRgb(hex)
  const mix = (channel: number) => Math.round(channel + (255 - channel) * amount)
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`
}

function polygonBox(poly: Array<[number, number]>) {
  const xs = poly.map((point) => point[0])
  const ys = poly.map((point) => point[1])
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  return { minX, maxX, minY, maxY, w: maxX - minX, h: maxY - minY }
}

function widthAtY(poly: Array<[number, number]>, y: number): number {
  const xs: number[] = []
  for (let index = 0; index < poly.length; index += 1) {
    const [x1, y1] = poly[index]
    const [x2, y2] = poly[(index + 1) % poly.length]
    if (y1 === y2) {
      if (Math.abs(y - y1) < 0.001) xs.push(x1, x2)
      continue
    }
    if ((y >= y1 && y <= y2) || (y >= y2 && y <= y1)) {
      const t = (y - y1) / (y2 - y1)
      xs.push(x1 + (x2 - x1) * t)
    }
  }
  if (xs.length < 2) return 0
  return Math.max(...xs) - Math.min(...xs)
}

/** Longest horizontal chord of a polygon, used to size labels that actually fit. */
function maxRunWidth(poly: Array<[number, number]>) {
  const box = polygonBox(poly)
  let widest = 0
  for (let step = 1; step < 32; step += 1) {
    const y = box.minY + (box.h * step) / 32
    widest = Math.max(widest, widthAtY(poly, y))
  }
  return widest
}

const estimateText = (text: string, size: number, factor = 0.56) => text.length * size * factor

function polygonArea(poly: Array<[number, number]>) {
  let sum = 0
  for (let i = 0; i < poly.length; i += 1) {
    const [x1, y1] = poly[i]
    const [x2, y2] = poly[(i + 1) % poly.length]
    sum += x1 * y2 - x2 * y1
  }
  return Math.abs(sum / 2)
}

/** Vertex average, used as a last-resort label spot for slanted blocks. */
function polygonCentroid(poly: Array<[number, number]>) {
  let x = 0
  let y = 0
  for (const point of poly) {
    x += point[0]
    y += point[1]
  }
  return { x: x / poly.length, y: y / poly.length }
}

function pointInPoly(poly: Array<[number, number]>, x: number, y: number) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/**
 * True when the whole text box sits on the room polygon, not just its centre.
 * Angled and L-shaped rooms otherwise let labels spill into the corridor.
 */
function boxInsidePoly(
  poly: Array<[number, number]>,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const left = x - width / 2
  const right = x + width / 2
  const top = y - height / 2
  const bottom = y + height / 2
  const samples: Array<[number, number]> = []
  for (let step = 0; step <= 4; step += 1) {
    const px = left + ((right - left) * step) / 4
    const py = top + ((bottom - top) * step) / 4
    samples.push([px, top], [px, bottom], [left, py], [right, py])
  }
  samples.push([left, top], [right, top], [left, bottom], [right, bottom])
  return samples.every(([sx, sy]) => pointInPoly(poly, sx, sy))
}

/**
 * Find the widest spot inside a room polygon for its label, so numbers stay
 * legible on angled and L-shaped rooms instead of following a scene anchor
 * that may sit slightly outside the drawn block.
 */
function labelPlacement(
  poly: Array<[number, number]>,
  boxW: number,
  boxH: number,
): { x: number; y: number } | null {
  const box = polygonBox(poly)
  let best: { x: number; y: number; score: number } | null = null
  const steps = 26
  for (let row = 1; row < steps; row += 1) {
    for (let col = 1; col < steps; col += 1) {
      const x = box.minX + (box.w * col) / steps
      const y = box.minY + (box.h * row) / steps
      if (!pointInPoly(poly, x, y)) continue
      if (!boxInsidePoly(poly, x, y, boxW, boxH)) continue
      let score = Infinity
      for (let i = 0; i < poly.length; i += 1) {
        const [x1, y1] = poly[i]
        const [x2, y2] = poly[(i + 1) % poly.length]
        const dx = x2 - x1
        const dy = y2 - y1
        const length = Math.hypot(dx, dy) || 1
        const dist = Math.abs(dy * x - dx * y + x2 * y1 - y2 * x1) / length
        // Vertical breathing room matters more than raw edge distance.
        if (dist < score) score = dist
      }
      if (!best || score > best.score) best = { x, y, score }
    }
  }
  return best ? { x: best.x, y: best.y } : null
}

interface LabelPlan {
  numberSize: number
  nameSize: number
}

function labelPlan(anchor: FloorRoomAnchor): LabelPlan | null {
  const box = polygonBox(anchor.poly)
  if (box.w < 24 || Math.min(box.w, box.h) < 16) return null
  if (box.w >= 72 && box.h >= 50) return { numberSize: 26, nameSize: 13.5 }
  if (box.w >= 44 && box.h >= 30) return { numberSize: 18, nameSize: 10.5 }
  return { numberSize: 13, nameSize: 0 }
}

function resolveCategory(anchor: FloorRoomAnchor, room?: IndoorRoom) {
  if (room) return { label: room.categoryLabel, color: room.color }
  const fallback = FALLBACK_CATEGORIES.find((entry) => anchor.roomId.includes(entry.match))
  if (fallback) return { label: fallback.label, color: fallback.color }
  return { label: 'Other', color: anchor.badgeBg }
}

/**
 * Lay a room name out inside the real polygon. A line is only kept when it can
 * be fitted without squashing the type beyond recognition; otherwise the block
 * shows its number alone and the full name stays in the tooltip and directory.
 */
function buildNameLines(
  name: string,
  poly: Array<[number, number]>,
  centerY: number,
  nameSize: number,
): string[] {
  const words = name.replace(/\s+/g, ' ').trim().split(' ')
  const lines: string[] = []
  let current = ''
  let lineIndex = 0

  const lineWidth = (index: number) =>
    widthAtY(poly, centerY + index * nameSize * 1.16) * 0.84

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (estimateText(candidate, nameSize) <= lineWidth(lineIndex)) {
      current = candidate
      continue
    }
    if (!current) return []
    lines.push(current)
    lineIndex += 1
    if (lineIndex >= 2) return []
    current = word
    if (estimateText(word, nameSize) > lineWidth(lineIndex)) return []
  }

  if (current) lines.push(current)
  if (lines.length === 0) return []
  const count = Math.min(lines.length, 2)
  const box = polygonBox(poly)
  const tooWide = lines.slice(0, count).some(
    (line, index) =>
      estimateText(line, nameSize) > lineWidth(index) ||
      estimateText(line, nameSize) > box.w * 0.9,
  )
  const tooTall = count * nameSize * 1.16 > box.h * 0.86
  return tooWide || tooTall ? [] : lines.slice(0, count)
}

function RoomBlock({
  anchor,
  room,
  selected,
  hovered,
  showLabel,
  onSelect,
  onHover,
}: {
  anchor: FloorRoomAnchor
  room?: IndoorRoom
  selected: boolean
  hovered: boolean
  showLabel: boolean
  onSelect: (room: IndoorRoom) => void
  onHover: (anchor: FloorRoomAnchor | null, event?: React.PointerEvent) => void
}) {
  const category = resolveCategory(anchor, room)
  const basePlan = labelPlan(anchor)
  const number = room?.number ?? ''
  const name = room?.name ?? anchor.title
  const cx = anchor.cx
  const cy = anchor.cy
  const hasNumber = number.length > 0
  const isCirculation = category.label === 'Circulation'

  // Scale the type down to the real chord inside the block so long numbers or
  // names are never squashed flat against a corridor wall.
  const run = maxRunWidth(anchor.poly)
  const fitSize = (size: number, chars: number, factor: number, floor = 8) => {
    const fitted = Math.min(size, (run * 0.9) / (Math.max(1, chars) * factor))
    return fitted >= floor ? fitted : 0
  }
  const plan =
    showLabel && basePlan
      ? {
          numberSize: hasNumber ? fitSize(basePlan.numberSize, number.length, 0.62, 8) : 0,
          nameSize: basePlan.nameSize > 0 ? fitSize(basePlan.nameSize, 12, 0.56, 8.5) : 0,
        }
      : null

  const nameLines =
    plan && plan.nameSize > 0 && name
      ? buildNameLines(name, anchor.poly, cy, plan.nameSize)
      : []

  const numberHeight = hasNumber && plan ? plan.numberSize : 0
  const nameHeight = nameLines.length > 0 && plan ? nameLines.length * plan.nameSize * 1.16 : 0
  const gap = numberHeight > 0 && nameHeight > 0 && plan ? plan.nameSize * 0.24 : 0
  const totalHeight = numberHeight + gap + nameHeight
  const widestLine = nameLines.reduce(
    (widest, line) => Math.max(widest, estimateText(line, plan?.nameSize ?? 0) * 0.96),
    hasNumber && plan ? estimateText(number, plan.numberSize, 0.62) * 0.96 : 0,
  )

  // Prefer the widest spot inside the drawn room; fall back to the centre of
  // slanted blocks, where an axis-aligned text box can still read cleanly.
  const placement =
    plan === null
      ? null
      : labelPlacement(anchor.poly, Math.max(widestLine, 10), Math.max(totalHeight, 10))
  const centroid = polygonCentroid(anchor.poly)
  const anchorInside = pointInPoly(anchor.poly, cx, cy)
  const labelX = placement?.x ?? (anchorInside ? cx : centroid.x)
  const centerY = placement?.y ?? (anchorInside ? cy : centroid.y)
  const top = centerY - totalHeight / 2
  const numberBaseline = numberHeight > 0 && plan ? top + plan.numberSize * 0.82 : 0
  const nameTop = top + numberHeight + gap
  const nameBaselines =
    plan && nameLines.length > 0
      ? nameLines.map((_, index) => nameTop + plan.nameSize * (0.82 + index * 1.16))
      : []

  const numberFits =
    hasNumber &&
    numberHeight > 0 &&
    plan !== null &&
    (placement
      ? boxInsidePoly(
          anchor.poly,
          labelX,
          numberBaseline - plan.numberSize * 0.34,
          estimateText(number, plan.numberSize, 0.62) * 0.96,
          plan.numberSize * 1.1,
        )
      : pointInPoly(anchor.poly, labelX, numberBaseline - plan.numberSize * 0.4))

  // Drop any line whose glyph box would leave the room polygon, so labels never
  // bleed into a corridor or the neighbouring room.
  const visibleNumbers = numberFits
  const visibleNameLines =
    plan === null
      ? []
      : nameLines
          .map((line, index) => ({ line, baseline: nameBaselines[index] }))
          .filter(
            (entry) =>
              boxInsidePoly(
                anchor.poly,
                labelX,
                entry.baseline - plan.nameSize * 0.34,
                estimateText(entry.line, plan.nameSize, 0.56) * 0.96,
                plan.nameSize * 1.1,
              ),
          )
  const labelCenterX = labelX

  const points = anchor.poly.map((point) => point.join(',')).join(' ')
  const label = `${number ? `Room ${number}, ` : ''}${name}, ${category.label}`

  const fittedLength = (
    text: string,
    size: number,
    baseline: number,
    factor: number,
  ): number | undefined => {
    const available = widthAtY(anchor.poly, baseline - size * 0.3) * 0.86
    if (available <= 8) return undefined
    const natural = estimateText(text, size, factor)
    if (natural <= available) return undefined
    return available
  }

  return (
    <g
      className={`board-room${selected ? ' is-selected' : ''}${hovered ? ' is-hovered' : ''}${isCirculation ? ' is-circulation' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={() => {
        if (room) onSelect(room)
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        if (room) onSelect(room)
      }}
      onPointerEnter={(event) => onHover(anchor, event)}
      onPointerLeave={() => onHover(null)}
    >
      <polygon
        className="board-room__shape"
        points={points}
        style={{
          fill: isCirculation ? '#ece8dc' : pastel(category.color),
          stroke: hovered || selected ? category.color : '#fffdf8',
        }}
      />
      <title>{label}</title>
      {plan && (visibleNumbers || visibleNameLines.length > 0) && (
        <g className="board-room__label" aria-hidden="true">
          {visibleNumbers && (
            <text
              className="board-room__number"
              x={labelCenterX}
              y={numberBaseline}
              fontSize={plan.numberSize}
              textLength={fittedLength(number, plan.numberSize, numberBaseline, 0.62)}
              lengthAdjust="spacingAndGlyphs"
            >
              {number}
            </text>
          )}
          {visibleNameLines.map((entry, index) => (
            <text
              className="board-room__name"
              key={`${anchor.id}-${index}`}
              x={labelCenterX}
              y={entry.baseline}
              fontSize={plan.nameSize}
              textLength={fittedLength(entry.line, plan.nameSize, entry.baseline, 0.56)}
              lengthAdjust="spacingAndGlyphs"
            >
              {entry.line}
            </text>
          ))}
        </g>
      )}
    </g>
  )
}

export function IndoorOrientationBoard({
  floor,
  floors,
  config,
  selectedRoomId,
  indoorStartId = null,
  indoorRoute = null,
  onSelectRoom,
  onFloorChange,
  onExit,
  onShow3d,
}: IndoorOrientationBoardProps) {
  const [hover, setHover] = useState<{ anchor: FloorRoomAnchor; x: number; y: number } | null>(null)

  const roomMap = useMemo(() => new Map(floor.rooms.map((room) => [room.id, room])), [floor.rooms])

  const plottedRooms = useMemo(
    () => config.rooms.filter((anchor) => roomMap.has(anchor.roomId)),
    [config.rooms, roomMap],
  )

  const plottedIds = useMemo(
    () => new Set(config.rooms.map((anchor) => anchor.roomId)),
    [config.rooms],
  )

  // Several scene anchors can belong to one room (the library hall is split into
  // reading room, reference section and stack segments). Label the largest piece
  // once so the board never prints the same room number twice.
  const labelAnchorIds = useMemo(() => {
    const best = new Map<string, { id: string; area: number }>()
    for (const anchor of config.rooms) {
      const area = polygonArea(anchor.poly)
      const current = best.get(anchor.roomId)
      if (!current || area > current.area) best.set(anchor.roomId, { id: anchor.id, area })
    }
    return new Set([...best.values()].map((entry) => entry.id))
  }, [config.rooms])

  const unplotted = useMemo(
    () => floor.rooms.filter((room) => !plottedIds.has(room.id)),
    [floor.rooms, plottedIds],
  )

  const legend = useMemo(() => {
    const counts = new Map<string, { color: string; count: number }>()
    for (const anchor of config.rooms) {
      const room = roomMap.get(anchor.roomId)
      const category = resolveCategory(anchor, room)
      const current = counts.get(category.label)
      if (current) current.count += 1
      else counts.set(category.label, { color: category.color, count: 1 })
    }
    return [...counts.entries()]
      .map(([label, entry]) => ({ label, ...entry }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
  }, [config.rooms, roomMap])

  const footprint = config.footprintPoly.map((point) => point.join(',')).join(' ')
  const apron = config.apronPoly.length
    ? config.apronPoly.map((point) => point.join(',')).join(' ')
    : null
  const originAnchor = indoorStartId
    ? config.rooms.find((anchor) => anchor.roomId === indoorStartId) ?? null
    : null
  const activePinX = originAnchor ? originAnchor.cx : config.userPin.x
  const activePinY = originAnchor ? originAnchor.cy : config.userPin.y
  const pinLabel = originAnchor
    ? originAnchor.title
    : config.userPin.label.includes('Entrance')
      ? 'Main entrance'
      : 'Main lobby'
  const shadowId = `board-shadow-${floor.id}`
  const planBox = polygonBox(config.footprintPoly)
  const padX = Math.max(40, planBox.w * 0.09)
  const padTop = Math.max(36, planBox.h * 0.04)
  const padBottom = Math.max(46, planBox.h * 0.05)
  const viewBox = `${planBox.minX - padX} ${planBox.minY - padTop} ${
    planBox.w + padX * 2
  } ${planBox.h + padTop + padBottom}`

  const handleHover = (anchor: FloorRoomAnchor | null, event?: React.PointerEvent) => {
    if (!anchor || !event) {
      setHover(null)
      return
    }
    setHover({ anchor, x: event.clientX, y: event.clientY })
  }

  return (
    <div className="indoor-wrap indoor-wrap--board">
      <div className="indoor-board">
        <header className="indoor-board__head">
          <div className="indoor-board__titles">
            <p className="indoor-board__kicker">Main Academic Block · Indoor wayfinding</p>
            <h2 className="indoor-board__title">{floor.label} Floor</h2>
            <p className="indoor-board__sub">
              Room identification board · not to scale · corridor navigation unavailable
            </p>
          </div>
          <div className="indoor-board__tools">
            <span className="indoor-board__north" aria-label="Plan orientation: north is up">
              <svg viewBox="0 0 24 30" width="16" height="20" aria-hidden="true">
                <path d="M12 2 18 24l-6-4-6 4Z" fill="currentColor" />
              </svg>
              <span>N</span>
            </span>
            <button
              type="button"
              className="indoor-board__view"
              onClick={onShow3d}
              title="Switch to the interactive 3D floor view"
            >
              <Icon name="layers" size={14} />
              <span>3D view</span>
            </button>
          </div>
        </header>

        <div className="indoor-board__tabs" role="group" aria-label="Select a floor">
          {floors.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`indoor-board__tab${entry.id === floor.id ? ' is-active' : ''}`}
              aria-pressed={entry.id === floor.id}
              onClick={() => onFloorChange(entry.id)}
              title={`${entry.label} floor · ${entry.pinnedCount} of ${entry.roomCount} rooms have a plan position`}
            >
              {entry.shortLabel}
            </button>
          ))}
          <span className="indoor-board__tab-divider" aria-hidden="true" />
          <button
            type="button"
            className="indoor-board__exit"
            onClick={onExit}
            title="Back to outdoor map"
          >
            <Icon name="arrow-left" size={14} />
            <span>Outdoor map</span>
          </button>
        </div>

        <div className="indoor-board__plan">
          <svg
            className="indoor-board__svg"
            viewBox={viewBox}
            preserveAspectRatio="xMidYMid meet"
            role="group"
            aria-label={`${floor.label} floor orientation board. Colour-coded rooms with numbers and names. ${plottedRooms.length} rooms are plotted.`}
          >
            <defs>
              <filter id={shadowId} x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="5" stdDeviation="7" floodColor="#1f2d26" floodOpacity="0.16" />
              </filter>
            </defs>

            <polygon
              className="board-footprint"
              points={footprint}
              filter={`url(#${shadowId})`}
            />

            {config.walls.map((wall, index) => (
              <line
                key={`wall-${index}`}
                className="board-wall"
                x1={wall[0]}
                y1={wall[1]}
                x2={wall[2]}
                y2={wall[3]}
                strokeWidth={Math.max(2, wall[4] * 0.5)}
              />
            ))}

            {apron && (
              <g className="board-apron">
                <polygon points={apron} />
              </g>
            )}

            {config.rooms.map((anchor) => (
              <RoomBlock
                key={anchor.id}
                anchor={anchor}
                room={roomMap.get(anchor.roomId)}
                selected={anchor.roomId === selectedRoomId}
                hovered={hover?.anchor.id === anchor.id}
                showLabel={labelAnchorIds.has(anchor.id)}
                onSelect={onSelectRoom}
                onHover={handleHover}
              />
            ))}

            {config.stairs.map((stair, index) => {
              const angle = (stair.rotationY * 180) / Math.PI
              const stepLines = Array.from({ length: stair.steps }, (_, step) => {
                const y = -stair.depth / 2 + ((step + 1) * stair.depth) / (stair.steps + 1)
                return (
                  <line
                    key={step}
                    x1={-stair.width / 2 + 3}
                    y1={y}
                    x2={stair.width / 2 - 3}
                    y2={y}
                  />
                )
              })
              return (
                <g
                  key={`stair-${index}`}
                  className="board-stair"
                  transform={`translate(${stair.cx} ${stair.cy}) rotate(${angle.toFixed(1)})`}
                >
                  <rect
                    x={-stair.width / 2}
                    y={-stair.depth / 2}
                    width={stair.width}
                    height={stair.depth}
                    rx={2}
                  />
                  {stepLines}
                </g>
              )
            })}

            {indoorRoute && indoorRoute.points.length >= 2 && (
              <BoardRouteOverlay route={indoorRoute} />
            )}

            {(!indoorRoute || indoorRoute.points.length < 2) && (
              <g
                className="board-you"
                transform={`translate(${activePinX} ${activePinY})`}
              >
                <circle className="board-you__pulse" cy={-36} r={26} />
                <path
                  className="board-you__pin"
                  d="M0 0c-13-16-19-27-19-36a19 19 0 1 1 38 0C19-27 13-16 0 0Z"
                />
                <circle className="board-you__dot" cy={-36} r={6.5} />
                <line className="board-you__leader" x1={0} y1={4} x2={0} y2={14} />
                <g className="board-you__tag" transform="translate(0 14)">
                  <rect x={-58} y={0} width={116} height={34} rx={8} />
                  <text y={14}>You are here</text>
                  <text className="board-you__tag-sub" y={27}>
                    {pinLabel}
                  </text>
                </g>
              </g>
            )}
          </svg>
        </div>

        <footer className="indoor-board__foot">
          <div className="indoor-board__legend" aria-label="Room categories on this board">
            {legend.map((entry) => (
              <span className="indoor-board__legend-item" key={entry.label}>
                <i style={{ background: entry.color }} />
                {entry.label}
                <em>{entry.count}</em>
              </span>
            ))}
          </div>
          <p className="indoor-board__note">
            <Icon name="info" size={12} />
            <span>
              {plottedRooms.length} of {floor.roomCount} rooms plotted
              {unplotted.length > 0 ? ` · ${unplotted.length} listed without a verified plan position` : ''}.
              Geometry follows the AICTE architect plan; entrance, stair and north positions still need campus
              verification. No emergency route is shown.
            </span>
          </p>
        </footer>
      </div>

      {hover && (
        <div className="map-tooltip" style={{ left: hover.x + 16, top: hover.y + 16 }} role="tooltip">
          <span className="map-tooltip__abbr">
            {roomMap.get(hover.anchor.roomId)?.number ?? floor.shortLabel}
          </span>
          <span className="map-tooltip__name">
            {roomMap.get(hover.anchor.roomId)?.name ?? hover.anchor.title}
          </span>
        </div>
      )}
    </div>
  )
}

function BoardRouteOverlay({ route }: { route: GroundRouteResult }) {
  const dots: Array<{ x: number; y: number }> = []
  const spacing = 11
  for (let i = 1; i < route.points.length; i += 1) {
    const [ax, ay] = route.points[i - 1]
    const [bx, by] = route.points[i]
    const len = Math.hypot(bx - ax, by - ay)
    if (len < 3) continue
    const steps = Math.max(1, Math.floor(len / spacing))
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps
      if (i === 1 && t * len < 9) continue
      if (i === route.points.length - 1 && (1 - t) * len < 12) continue
      dots.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t })
    }
  }

  const start = route.points[0]
  const end = route.points[route.points.length - 1]
  const midIdx = Math.floor(route.points.length / 2)
  const mid = route.points[midIdx]

  return (
    <g className="board-route" aria-label={`Indicative corridor path from ${route.startLabel} to ${route.endLabel}`}>
      {dots.map((dot, index) => (
        <circle
          key={index}
          className="board-route__dot"
          cx={dot.x}
          cy={dot.y}
          r={4.2}
        />
      ))}
      <circle className="board-route__start" cx={start[0]} cy={start[1]} r={7.5} />
      <g className="board-route__end" transform={`translate(${end[0]} ${end[1]})`}>
        <path d="M0 0c-9-11-14-19-14-26a14 14 0 1 1 28 0C14-19 9-11 0 0Z" />
        <circle cy={-26} r={4.8} />
      </g>
      <g className="board-route__pill" transform={`translate(${mid[0]} ${mid[1] - 18})`}>
        <rect x={-64} y={-20} width={128} height={20} rx={10} />
        <text x={0} y={-7}>
          Indicative indoor walk
        </text>
      </g>
    </g>
  )
}

