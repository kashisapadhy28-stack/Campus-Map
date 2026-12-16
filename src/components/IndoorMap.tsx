import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { IndoorFloor, IndoorRoom, ViewBox } from '../types'
import { publicUrl } from '../hooks/useCampusData'
import { INDOOR_3D_CONFIGS } from '../lib/indoorFloor3dScene'
import type { GroundRouteResult } from '../lib/indoorRouting'
import { IndoorFloor3D } from './IndoorFloor3D'
import { IndoorOrientationBoard } from './IndoorOrientationBoard'
import { Icon } from './Icon'

const MIN_W = 220
const PAN_MARGIN = 160

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

interface IndoorMapProps {
  floor: IndoorFloor
  floors: IndoorFloor[]
  selectedRoomId: string | null
  indoorStartId?: string | null
  indoorRoute?: GroundRouteResult | null
  onSelectRoom: (room: IndoorRoom) => void
  onFloorChange: (floorId: string) => void
  onExit: () => void
}

function FloorToolbar({
  floor,
  floors,
  onFloorChange,
  onExit,
  onShowBoard,
}: {
  floor: IndoorFloor
  floors: IndoorFloor[]
  onFloorChange: (floorId: string) => void
  onExit: () => void
  onShowBoard?: () => void
}) {
  return (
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
      {onShowBoard && (
        <button
          type="button"
          className="btn btn--ghost btn--small indoor-view-switch"
          onClick={onShowBoard}
          aria-label="Switch to the flat orientation board"
          title="Flat orientation board"
        >
          <Icon name="map" size={15} />
          <span>Board view</span>
        </button>
      )}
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
  )
}

function RoomLegend() {
  return (
    <div className="indoor-legend" aria-label="Room colour legend">
      <span><i style={{ background: '#1d4ed8' }} /> Classroom</span>
      <span><i style={{ background: '#0f766e' }} /> Lab</span>
      <span><i style={{ background: '#b45309' }} /> Workshop / studio</span>
      <span><i style={{ background: '#6d28d9' }} /> Office</span>
      <span><i style={{ background: '#b91c1c' }} /> Amenity</span>
    </div>
  )
}

export function IndoorMap(props: IndoorMapProps) {
  const {
    floor,
    floors,
    selectedRoomId,
    indoorStartId = null,
    indoorRoute = null,
    onSelectRoom,
    onFloorChange,
    onExit,
  } = props
  const config3d = INDOOR_3D_CONFIGS[floor.id]
  // The flat orientation board mirrors the printed wall map and is the default
  // floor experience. The interactive 3D massing stays one tap away.
  const [viewMode, setViewMode] = useState<'board' | '3d'>('board')

  if (!config3d) return <IndoorFloorSvg {...props} />

  if (viewMode === 'board') {
    return (
      <IndoorOrientationBoard
        floor={floor}
        floors={floors}
        config={config3d}
        selectedRoomId={selectedRoomId}
        indoorStartId={indoorStartId}
        indoorRoute={indoorRoute}
        onSelectRoom={onSelectRoom}
        onFloorChange={onFloorChange}
        onExit={onExit}
        onShow3d={() => setViewMode('3d')}
      />
    )
  }

  return (
    <div className="indoor-wrap indoor-wrap--3d">
      <div className="map-title-chip map-title-chip--hero indoor-3d-title">
        <span className="map-title-chip__dot" aria-hidden="true" />
        <span>
          <strong>Indoor floor map — {floor.label} floor</strong>
          <small>Room identification only · corridor navigation unavailable</small>
        </span>
      </div>
      <FloorToolbar
        floor={floor}
        floors={floors}
        onFloorChange={onFloorChange}
        onExit={onExit}
        onShowBoard={() => setViewMode('board')}
      />
      <IndoorFloor3D
        key={config3d.floorId}
        floor={floor}
        config={config3d}
        selectedRoomId={selectedRoomId}
        indoorStartId={indoorStartId}
        indoorRoute={indoorRoute}
        onSelectRoom={onSelectRoom}
      />
      <RoomLegend />
    </div>
  )
}

function IndoorFloorSvg({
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
    if (!selectedRoomId) return
    const room = roomMap.get(selectedRoomId)
    if (!room || room.x === null || room.y === null) return
    const svg = svgRef.current
    const rect = svg?.getBoundingClientRect()
    const aspect = rect && rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 2.2
    let targetW = 620
    let targetH = targetW / aspect
    if (targetH < 380) {
      targetH = 380
      targetW = targetH * aspect
    }
    animateTo(
      clampView({ x: room.x - targetW / 2, y: room.y - targetH / 2, w: targetW, h: targetH }),
      560,
    )
  }, [selectedRoomId, roomMap, animateTo, clampView])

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
    const element = (event.target as Element).closest('[data-room-id]')
    if (!element) return
    const id = element.getAttribute('data-room-id')
    const room = id ? roomMap.get(id) : null
    if (room) onSelectRoom(room)
  }

  const handleKeyDown = (event: React.KeyboardEvent<SVGSVGElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    const element = (event.target as Element).closest('[data-room-id]')
    if (!element) return
    event.preventDefault()
    const id = element.getAttribute('data-room-id')
    const room = id ? roomMap.get(id) : null
    if (room) onSelectRoom(room)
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

  return (
    <div className={`indoor-wrap${panning ? ' is-panning' : ''}`} ref={wrapRef}>
      <FloorToolbar
        floor={floor}
        floors={floors}
        onFloorChange={onFloorChange}
        onExit={onExit}
      />

      <div className="indoor-status" role="note">
        <Icon name="info" size={13} />
        <span>Corridor navigation unavailable · room identification only</span>
      </div>

      <svg
        ref={svgRef}
        className={`indoor-svg${selectedRoomId ? ' has-selection' : ''}`}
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

          <RoomLegend />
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
