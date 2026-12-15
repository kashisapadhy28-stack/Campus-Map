import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { IndoorFloor, IndoorRoom, ViewBox } from '../types'
import { publicUrl } from '../hooks/useCampusData'
import { Icon, type IconName } from './Icon'

const MIN_W = 200
const PAN_MARGIN = 160

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

const GROUND_CALLOUT_LABELS: Record<string, { label: string; priority: number }> = {
  'ground-001': { label: 'Workshop 001', priority: 10 },
  'ground-005': { label: 'Laboratory', priority: 9 },
  'ground-003': { label: 'Exam Section', priority: 8 },
  'ground-006-b': { label: 'Canteen 006-B', priority: 9 },
  'ground-010': { label: 'Principal Cabin', priority: 8 },
  'ground-014': { label: 'Accounts 014', priority: 8 },
  'ground-018': { label: 'First Aid 018', priority: 9 },
  'ground-019': { label: 'Computer Centre 019', priority: 10 },
  'ground-004': { label: 'Tutorial Room 004', priority: 5 },
  'ground-006-a': { label: 'Language Lab', priority: 5 },
  'ground-009-a': { label: 'Boys Room 009-A', priority: 5 },
  'ground-011': { label: 'Office Admin 011', priority: 5 },
  'ground-012': { label: 'Admin Office 012', priority: 4 },
  'ground-013': { label: 'Registrar 013', priority: 4 },
  'ground-015': { label: 'Board Room 015', priority: 5 },
  'ground-016': { label: 'Reception 016', priority: 5 },
  'ground-017': { label: 'Trustee Cabin 017', priority: 4 },
  'ground-017-a': { label: 'Trustee 017-A', priority: 3 },
  'ground-010-a': { label: 'P.A. to Principal', priority: 3 },
  'ground-kitchen': { label: 'Kitchen', priority: 3 },
  'ground-generator-room': { label: 'Generator', priority: 3 },
  'ground-main-corridor': { label: 'Main Corridor', priority: 2 },
  'ground-open-to-sky': { label: 'Entrance Foyer', priority: 1 },
}

function getRoomBadgeStyle(room: IndoorRoom): { icon: IconName; bg: string } {
  if (room.id === 'ground-018') return { icon: 'first-aid', bg: '#dc2626' }
  if (room.id === 'ground-006-b' || room.id === 'ground-kitchen') {
    return { icon: 'food', bg: '#ea580c' }
  }
  if (room.id === 'ground-019') return { icon: 'monitor', bg: '#0f766e' }
  switch (room.category) {
    case 'lab':
      return { icon: 'sparkle', bg: '#0f766e' }
    case 'workshop':
      return { icon: 'building', bg: '#6d28d9' }
    case 'classroom':
      return { icon: 'pen', bg: '#2563eb' }
    case 'office':
      return { icon: 'admin', bg: '#d97706' }
    case 'amenity':
      return { icon: 'users', bg: '#0d9488' }
    default:
      return { icon: 'pin', bg: '#475569' }
  }
}

interface IndoorMapProps {
  floor: IndoorFloor
  floors: IndoorFloor[]
  selectedRoomId: string | null
  onSelectRoom: (room: IndoorRoom) => void
  onFloorChange: (floorId: string) => void
  onExit: () => void
}

export function IndoorMap({
  floor,
  floors,
  selectedRoomId,
  onSelectRoom,
  onFloorChange,
  onExit,
}: IndoorMapProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const cacheRef = useRef<Map<string, string>>(new Map())
  const viewBoxRef = useRef<ViewBox>({ x: 0, y: 0, w: floor.imageWidth, h: floor.imageHeight })
  const [viewBox, setViewBox] = useState<ViewBox>(viewBoxRef.current)
  const [markup, setMarkup] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [panning, setPanning] = useState(false)
  const [hover, setHover] = useState<{ room: IndoorRoom; x: number; y: number } | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [wrapSize, setWrapSize] = useState({ w: 0, h: 0 })
  const animationRef = useRef(0)
  const hoverFrameRef = useRef(0)
  const didDragRef = useRef(false)
  const panRef = useRef<{
    pointerId: number
    startBox: ViewBox
    startSvg: { x: number; y: number }
    startClient: { x: number; y: number }
    inverse: DOMMatrix
    moved: boolean
  } | null>(null)

  const maxW = Math.max(floor.imageWidth * 2.4, MIN_W)
  const initialView = useMemo<ViewBox>(
    () => ({ x: 0, y: 0, w: floor.imageWidth, h: floor.imageHeight }),
    [floor.imageWidth, floor.imageHeight],
  )

  const clampView = useCallback(
    (box: ViewBox): ViewBox => {
      const w = clamp(box.w, MIN_W, maxW)
      const h = clamp(box.h, MIN_W, maxW)
      const minX = -PAN_MARGIN
      const maxX = floor.imageWidth + PAN_MARGIN - w
      const minY = -PAN_MARGIN
      const maxY = floor.imageHeight + PAN_MARGIN - h
      return {
        x: maxX < minX ? (floor.imageWidth - w) / 2 : clamp(box.x, minX, maxX),
        y: maxY < minY ? (floor.imageHeight - h) / 2 : clamp(box.y, minY, maxY),
        w,
        h,
      }
    },
    [floor.imageWidth, floor.imageHeight, maxW],
  )

  useEffect(() => {
    viewBoxRef.current = initialView
    setViewBox(initialView)
    setHover(null)
  }, [initialView])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    const cached = cacheRef.current.get(floor.id)
    if (cached) {
      setMarkup(cached)
      setLoading(false)
      return
    }
    fetch(publicUrl(floor.svg))
      .then((response) => {
        if (!response.ok) throw new Error(`${floor.svg} failed (${response.status})`)
        return response.text()
      })
      .then((text) => {
        if (!active) return
        const inner = text
          .replace(/<\?xml[\s\S]*?\?>/i, '')
          .replace(/<!--[\s\S]*?-->/g, '')
          .replace(/^[\s\S]*?<svg[^>]*>/i, '')
          .replace(/<\/svg>\s*$/i, '')
          .replace(/href=(["'])(?!data:|https?:|\/)(maps\/[^"']+)\1/gi, (_m, q: string, rel: string) => {
            return `href=${q}${publicUrl(rel)}${q}`
          })
        cacheRef.current.set(floor.id, inner)
        setMarkup(inner)
        setLoading(false)
      })
      .catch((reason: unknown) => {
        if (!active) return
        setError(reason instanceof Error ? reason.message : 'Unable to load this floor plan')
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [floor.id, floor.svg, attempt])

  const roomMap = useMemo(
    () => new Map(floor.rooms.map((room) => [room.id, room])),
    [floor.rooms],
  )

  const animateTo = useCallback((target: ViewBox, duration = 480) => {
    cancelAnimationFrame(animationRef.current)
    const from = viewBoxRef.current
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const k = easeInOutCubic(t)
      const next: ViewBox = {
        x: from.x + (target.x - from.x) * k,
        y: from.y + (target.y - from.y) * k,
        w: from.w + (target.w - from.w) * k,
        h: from.h + (target.h - from.h) * k,
      }
      viewBoxRef.current = next
      setViewBox(next)
      if (t < 1) animationRef.current = requestAnimationFrame(step)
    }
    animationRef.current = requestAnimationFrame(step)
  }, [])

  const toSvgPoint = useCallback((clientX: number, clientY: number, inverse?: DOMMatrix) => {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const matrix = inverse ?? svg.getScreenCTM()?.inverse()
    if (!matrix) return { x: 0, y: 0 }
    const point = svg.createSVGPoint()
    point.x = clientX
    point.y = clientY
    const transformed = point.matrixTransform(matrix)
    return { x: transformed.x, y: transformed.y }
  }, [])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const update = () => {
      const rect = el.getBoundingClientRect()
      setWrapSize({ w: rect.width, h: rect.height })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!selectedRoomId) return
    const room = roomMap.get(selectedRoomId)
    if (!room || room.x === null || room.y === null) return
    const svg = svgRef.current
    const rect = svg?.getBoundingClientRect()
    const aspect = rect && rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 1.5
    let targetW = floor.id === 'ground' ? 360 : 620
    let targetH = targetW / aspect
    if (floor.id === 'ground') {
      const roomEl = svg?.querySelector<SVGGraphicsElement>(
        `[data-room-id="${selectedRoomId}"] .indoor-room__zone`,
      )
      if (roomEl) {
        const bbox = roomEl.getBBox()
        targetW = clamp(Math.max(bbox.width * 3.1, 260), 260, 440)
        targetH = targetW / aspect
        if (targetH < Math.max(bbox.height * 2.5, 280)) {
          targetH = Math.max(bbox.height * 2.5, 280)
          targetW = targetH * aspect
        }
      } else if (targetH < 300) {
        targetH = 300
        targetW = targetH * aspect
      }
    } else if (targetH < 380) {
      targetH = 380
      targetW = targetH * aspect
    }
    animateTo(
      clampView({ x: room.x - targetW / 2, y: room.y - targetH / 2, w: targetW, h: targetH }),
      560,
    )
  }, [selectedRoomId, roomMap, floor.id, animateTo, clampView])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    svg.querySelectorAll<SVGElement>('[data-room-id]').forEach((element) => {
      const id = element.getAttribute('data-room-id')
      element.classList.toggle('is-selected', id === selectedRoomId)
    })
  }, [selectedRoomId, markup])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const current = viewBoxRef.current
      const cursor = toSvgPoint(event.clientX, event.clientY)
      const factor = event.deltaY > 0 ? 1.16 : 0.86
      const nextW = clamp(current.w * factor, MIN_W, maxW)
      const scale = nextW / current.w
      const next = clampView({
        x: cursor.x - (cursor.x - current.x) * scale,
        y: cursor.y - (cursor.y - current.y) * scale,
        w: nextW,
        h: current.h * scale,
      })
      viewBoxRef.current = next
      setViewBox(next)
    }
    svg.addEventListener('wheel', onWheel, { passive: false })
    return () => svg.removeEventListener('wheel', onWheel)
  }, [toSvgPoint, clampView, maxW, markup])

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  useEffect(() => {
    return () => {
      cancelAnimationFrame(animationRef.current)
      cancelAnimationFrame(hoverFrameRef.current)
    }
  }, [])

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if (event.button !== 0) return
    const svg = svgRef.current
    if (!svg) return
    const inverse = svg.getScreenCTM()?.inverse()
    if (!inverse) return
    const startSvg = toSvgPoint(event.clientX, event.clientY, inverse)
    svg.setPointerCapture(event.pointerId)
    panRef.current = {
      pointerId: event.pointerId,
      startBox: viewBoxRef.current,
      startSvg,
      startClient: { x: event.clientX, y: event.clientY },
      inverse,
      moved: false,
    }
    didDragRef.current = false
    setPanning(true)
    setHover(null)
  }

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const pan = panRef.current
    if (pan && pan.pointerId === event.pointerId) {
      const current = toSvgPoint(event.clientX, event.clientY, pan.inverse)
      const dx = pan.startSvg.x - current.x
      const dy = pan.startSvg.y - current.y
      if (
        Math.abs(event.clientX - pan.startClient.x) > 4 ||
        Math.abs(event.clientY - pan.startClient.y) > 4
      ) {
        pan.moved = true
        didDragRef.current = true
      }
      const next = clampView({
        x: pan.startBox.x + dx,
        y: pan.startBox.y + dy,
        w: pan.startBox.w,
        h: pan.startBox.h,
      })
      viewBoxRef.current = next
      setViewBox(next)
      return
    }

    const target = event.target as Element
    const element = target.closest('[data-room-id]')
    if (!element) {
      if (hover) setHover(null)
      return
    }
    const id = element.getAttribute('data-room-id')
    const room = id ? roomMap.get(id) : null
    if (!room) return
    cancelAnimationFrame(hoverFrameRef.current)
    const { clientX, clientY } = event
    hoverFrameRef.current = requestAnimationFrame(() => setHover({ room, x: clientX, y: clientY }))
  }

  const endPan = (event: React.PointerEvent<SVGSVGElement>) => {
    const pan = panRef.current
    if (pan && pan.pointerId === event.pointerId) {
      try {
        svgRef.current?.releasePointerCapture(event.pointerId)
      } catch {
        /* ignore */
      }
      panRef.current = null
      setPanning(false)
    }
  }

  const handleClick = (event: React.MouseEvent<SVGSVGElement>) => {
    if (didDragRef.current) {
      didDragRef.current = false
      return
    }
    // Pointer capture retargets the click to the <svg>; fall back to hit-testing
    // the release position so pin clicks keep working for real pointers.
    const direct = (event.target as Element).closest('[data-room-id]')
    const underPointer = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest('[data-room-id]')
    const element = direct ?? underPointer
    const id = element?.getAttribute('data-room-id')
    const room = id ? roomMap.get(id) : null
    if (room) onSelectRoom(room)
  }

  const handleKeyDown = (event: React.KeyboardEvent<SVGSVGElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    const element = (event.target as Element).closest('[data-room-id]')
    const id = element?.getAttribute('data-room-id')
    const room = id ? roomMap.get(id) : null
    if (room) {
      event.preventDefault()
      onSelectRoom(room)
    }
  }

  const zoomBy = (factor: number) => {
    const current = viewBoxRef.current
    const nextW = clamp(current.w * factor, MIN_W, maxW)
    const scale = nextW / current.w
    const nextH = current.h * scale
    animateTo(
      clampView({
        x: current.x + (current.w - nextW) / 2,
        y: current.y + (current.h - nextH) / 2,
        w: nextW,
        h: nextH,
      }),
      260,
    )
  }

  const resetView = () => {
    setHover(null)
    animateTo(clampView(initialView), 420)
  }

  const toggleFullscreen = async () => {
    const wrap = wrapRef.current
    if (!wrap) return
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await wrap.requestFullscreen()
    } catch {
      /* fullscreen may be blocked */
    }
  }

  const projectedCallouts = useMemo(() => {
    if (floor.id !== 'ground' || loading || error || wrapSize.w <= 0 || wrapSize.h <= 0) {
      return {
        pills: [] as Array<{ room: IndoorRoom; label: string; left: number; top: number; icon: IconName; bg: string }>,
        youHere: null as { left: number; top: number } | null,
      }
    }
    const scale = Math.min(wrapSize.w / viewBox.w, wrapSize.h / viewBox.h)
    const renderW = viewBox.w * scale
    const renderH = viewBox.h * scale
    const offsetX = (wrapSize.w - renderW) / 2
    const offsetY = (wrapSize.h - renderH) / 2
    const project = (sx: number, sy: number) => ({
      left: offsetX + (sx - viewBox.x) * scale,
      top: offsetY + (sy - viewBox.y) * scale,
    })

    const zoomFactor = floor.imageWidth / Math.max(1, viewBox.w)
    const placed: Array<{ x1: number; y1: number; x2: number; y2: number }> = []
    const entranceAnchor = project(454, 518)
    const youHereVisible =
      entranceAnchor.left > 40 &&
      entranceAnchor.left < wrapSize.w - 40 &&
      entranceAnchor.top > 72 &&
      entranceAnchor.top < wrapSize.h - 46

    if (youHereVisible) {
      placed.push({
        x1: entranceAnchor.left - 88,
        y1: entranceAnchor.top - 40,
        x2: entranceAnchor.left + 88,
        y2: entranceAnchor.top + 6,
      })
    }

    const candidates = floor.rooms
      .filter((r) => r.hasPin && r.x !== null && r.y !== null && r.id !== 'ground-open-to-sky')
      .map((room) => {
        const meta = GROUND_CALLOUT_LABELS[room.id] ?? { label: room.name, priority: 1 }
        const badge = getRoomBadgeStyle(room)
        const isSelected = room.id === selectedRoomId
        const isHovered = hover?.room.id === room.id
        return {
          room,
          label: meta.label,
          priority: (isSelected ? 1000 : isHovered ? 500 : 0) + meta.priority,
          minZoom: meta.priority >= 8 ? 0.5 : meta.priority >= 5 ? 1.28 : 1.75,
          isSelected,
          isHovered,
          ...badge,
        }
      })
      .sort((a, b) => b.priority - a.priority)

    const pills: Array<{ room: IndoorRoom; label: string; left: number; top: number; icon: IconName; bg: string }> = []
    for (const item of candidates) {
      if (!item.isSelected && !item.isHovered && zoomFactor < item.minZoom) continue
      const pos = project(item.room.x as number, item.room.y as number)
      if (pos.left < 24 || pos.left > wrapSize.w - 24 || pos.top < 64 || pos.top > wrapSize.h - 42) {
        continue
      }
      const boxW = Math.min(200, Math.max(88, item.label.length * 6.4 + 42))
      const boxH = 30
      const rect = {
        x1: pos.left - boxW / 2 - 4,
        y1: pos.top - boxH - 12,
        x2: pos.left + boxW / 2 + 4,
        y2: pos.top - 2,
      }
      const overlaps =
        !item.isSelected &&
        placed.some((other) => !(rect.x2 < other.x1 || rect.x1 > other.x2 || rect.y2 < other.y1 || rect.y1 > other.y2))
      if (overlaps) continue
      placed.push(rect)
      pills.push({
        room: item.room,
        label: item.label,
        left: pos.left,
        top: pos.top,
        icon: item.icon,
        bg: item.bg,
      })
    }

    return {
      pills,
      youHere: youHereVisible ? entranceAnchor : null,
    }
  }, [floor.id, floor.imageWidth, floor.rooms, loading, error, wrapSize, viewBox, selectedRoomId, hover])

  return (
    <div className={`indoor-wrap${panning ? ' is-panning' : ''}${floor.id === 'ground' ? ' is-clean-plan' : ''}`} ref={wrapRef}>
      <div className="indoor-toolbar">
        <div className="floor-switcher" role="group" aria-label="Select a floor">
          {floors.map((entry) => (
            <button
              key={entry.id}
              type="button"
              aria-pressed={entry.id === floor.id}
              className={`floor-tab${entry.id === floor.id ? ' is-active' : ''}`}
              onClick={() => onFloorChange(entry.id)}
              title={`${entry.label} floor · ${entry.pinnedCount} of ${entry.roomCount} rooms have a map pin`}
            >
              <span className="floor-tab__short">{entry.shortLabel}</span>
              <span className="floor-tab__long">{entry.label}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn btn--ghost btn--small indoor-exit"
          onClick={onExit}
          aria-label="Back to outdoor map"
          title="Back to outdoor map"
        >
          <Icon name="arrow-left" size={15} />
          <span>Outdoor map</span>
        </button>
      </div>

      <div className="indoor-status" role="note">
        <Icon name="info" size={13} />
        <span>Corridor navigation unavailable · room identification only</span>
      </div>

      <svg
        ref={svgRef}
        className={`indoor-svg${selectedRoomId ? ' has-selection' : ''}${floor.id === 'ground' ? ' is-clean-plan' : ''}`}
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
        preserveAspectRatio="xMidYMid meet"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endPan}
        onPointerCancel={endPan}
        onPointerLeave={(event) => {
          if (!panRef.current) setHover(null)
          endPan(event)
        }}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        role="application"
        aria-label={`Interactive indoor map of the ${floor.label} floor. Drag to pan, scroll to zoom, and select a room marker for details.`}
      >
        <g dangerouslySetInnerHTML={{ __html: markup }} />
      </svg>

      {!loading && !error && floor.id === 'ground' && (
        <div className="indoor-callouts" aria-label="Ground floor room labels">
          {projectedCallouts.youHere && (
            <div
              className="user-pin-badge-3d user-pin-badge-3d--indoor"
              style={{
                transform: `translate(${projectedCallouts.youHere.left}px, ${projectedCallouts.youHere.top}px) translate(-50%, calc(-100% - 14px))`,
              }}
            >
              You are here · Main Entrance
            </div>
          )}
          {projectedCallouts.pills.map((pill) => {
            const active = selectedRoomId === pill.room.id
            return (
              <button
                key={pill.room.id}
                type="button"
                className={`callout-3d callout-3d--indoor${active ? ' is-selected' : ''}`}
                style={{
                  transform: `translate(${pill.left}px, ${pill.top}px) translate(-50%, calc(-100% - 8px))`,
                }}
                onClick={(event) => {
                  event.stopPropagation()
                  onSelectRoom(pill.room)
                }}
                aria-label={`Zoom to ${pill.label}`}
              >
                <span className="callout-3d__icon" style={{ backgroundColor: pill.bg, color: '#ffffff' }}>
                  <Icon name={pill.icon} size={13} />
                </span>
                <span className="callout-3d__body">
                  <strong>{pill.label}</strong>
                </span>
              </button>
            )
          })}
        </div>
      )}

      {loading && (
        <div className="map-state" role="status">
          <span className="spinner" aria-hidden="true" />
          <p>Loading the {floor.label.toLowerCase()} floor plan…</p>
        </div>
      )}

      {error && (
        <div className="map-state map-state--error" role="alert">
          <Icon name="warning" size={24} />
          <p>{error}</p>
          <button
            type="button"
            className="btn btn--small"
            onClick={() => {
              setError(null)
              setAttempt((value) => value + 1)
            }}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="map-controls" role="group" aria-label="Indoor map zoom controls">
            <button type="button" className="map-control" onClick={() => zoomBy(0.8)} aria-label="Zoom in" title="Zoom in">
              <Icon name="plus" size={18} />
            </button>
            <button type="button" className="map-control" onClick={() => zoomBy(1.25)} aria-label="Zoom out" title="Zoom out">
              <Icon name="minus" size={18} />
            </button>
            <button type="button" className="map-control" onClick={resetView} aria-label="Fit the whole floor" title="Fit floor">
              <Icon name="reset" size={18} />
            </button>
            <button
              type="button"
              className="map-control"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              <Icon name="expand" size={17} />
            </button>
          </div>

          <div className="map-hint" aria-hidden="true">
            <Icon name="locate" size={14} />
            <span>Drag to pan · Scroll or use ± to zoom · Tap a marker for room details</span>
          </div>

          <div className="indoor-legend" aria-label="Room colour legend">
            <span><i style={{ background: '#1d4ed8' }} /> Classroom</span>
            <span><i style={{ background: '#0f766e' }} /> Lab</span>
            <span><i style={{ background: '#b45309' }} /> Workshop / studio</span>
            <span><i style={{ background: '#6d28d9' }} /> Office</span>
            <span><i style={{ background: '#b91c1c' }} /> Amenity</span>
          </div>
        </>
      )}

      {hover && (
        <div
          className="map-tooltip"
          style={{ left: hover.x + 16, top: hover.y + 16 }}
          role="tooltip"
        >
          <span className="map-tooltip__abbr">{hover.room.number ?? floor.shortLabel}</span>
          <span className="map-tooltip__name">{hover.room.name}</span>
        </div>
      )}
    </div>
  )
}
