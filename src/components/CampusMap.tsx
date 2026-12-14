import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CampusFacility, CampusPlace, PlannedRoute, UserLocation, ViewBox } from '../types'
import { publicUrl } from '../hooks/useCampusData'
import { Icon } from './Icon'

const MAP_W = 1600
const MAP_H = 1000
const AERIAL_W = 1024
const AERIAL_H = 682
const INITIAL_VIEW: ViewBox = { x: 0, y: 0, w: AERIAL_W, h: AERIAL_H }
const MIN_W = 190
const MAX_W = 2100
const MIN_FIT_W = 520
const PAN_MARGIN = 140
const FIT_PADDING = 90

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function clampView(box: ViewBox, stageW = MAP_W, stageH = MAP_H): ViewBox {
  const maxW = stageW === AERIAL_W ? 1280 : MAX_W
  const margin = stageW === AERIAL_W ? 90 : PAN_MARGIN
  const w = clamp(box.w, MIN_W, maxW)
  const h = clamp(box.h, MIN_W, maxW)
  const minX = -margin
  const maxX = stageW + margin - w
  const minY = -margin
  const maxY = stageH + margin - h
  return {
    x: maxX < minX ? (stageW - w) / 2 : clamp(box.x, minX, maxX),
    y: maxY < minY ? (stageH - h) / 2 : clamp(box.y, minY, maxY),
    w,
    h,
  }
}

function computeWholeCampusView(
  svg: SVGSVGElement | null,
  mapStyle: 'aerial' | 'vector' = 'vector',
): ViewBox {
  const stageW = mapStyle === 'aerial' ? AERIAL_W : MAP_W
  const stageH = mapStyle === 'aerial' ? AERIAL_H : MAP_H
  const fallback: ViewBox = { x: 0, y: 0, w: stageW, h: stageH }
  if (!svg) return fallback
  const rect = svg.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return fallback
  const aspect = rect.width / rect.height
  if (mapStyle === 'aerial') {
    if (aspect >= 0.82) return fallback
    const targetH = AERIAL_H
    const targetW = clamp(targetH * aspect, 420, AERIAL_W)
    const x = clamp(AERIAL_W / 2 - targetW / 2, 0, AERIAL_W - targetW)
    return { x, y: 0, w: targetW, h: targetH }
  }
  if (aspect >= 1.05) return fallback
  // On portrait viewports (mobile / tablet), fit the full 1000-unit campus height
  // and centre horizontally on the main academic block / turf axis so the map
  // fills the frame instead of sitting in tall empty vertical bands.
  const targetH = MAP_H
  const targetW = clamp(targetH * aspect, 460, MAP_W)
  const campusCenterX = 805
  const x = clamp(campusCenterX - targetW / 2, 0, MAP_W - targetW)
  return { x, y: 0, w: targetW, h: targetH }
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export interface CampusMapProps {
  places: CampusPlace[]
  facilities?: CampusFacility[]
  category?: string
  mapStyle?: 'aerial' | 'vector'
  selectedId: string | null
  selectedFacilityId?: string | null
  onSelect: (id: string) => void
  onFacilitySelect?: (id: string) => void
  zoomNonce?: number
  route?: PlannedRoute | null
  routeIndoorHint?: string | null
  onOpenRouteIndoor?: () => void
  userLocation?: UserLocation | null
  onRequestLocation?: () => void
}

const facilityCode = (label: string) =>
  label
    .split(/\s+/)
    .map((word) => word[0])
    .join('')
    .slice(0, 3)
    .toUpperCase()

const LANDMARK_BADGES: Array<{
  id: string
  x: number
  y: number
  bg: string
  label: string
  kind: 'college' | 'building' | 'sports' | 'turf' | 'gate'
}> = [
  { id: 'main-academic', x: 795, y: 366, bg: '#dc2626', label: 'VPPCOE Main College', kind: 'college' },
  { id: 'padmabhushan', x: 676, y: 628, bg: '#d97706', label: 'Padmabhushan Bldg.', kind: 'building' },
  { id: 'sports-complex', x: 1120, y: 636, bg: '#eab308', label: 'Sports Complex', kind: 'sports' },
  { id: 'turf', x: 910, y: 755, bg: '#2563eb', label: 'Vasantdada Patil Turf', kind: 'turf' },
  { id: 'main-gate', x: 700, y: 184, bg: '#b91c1c', label: 'Main Gate', kind: 'gate' },
]

const AERIAL_PIN_COORDS: Record<string, { x: number; y: number }> = {
  'main-gate': { x: 435, y: 180 },
  'main-academic': { x: 525, y: 270 },
  padmabhushan: { x: 412, y: 355 },
  'sports-complex': { x: 492, y: 472 },
  turf: { x: 685, y: 158 },
  'parking-west': { x: 255, y: 325 },
  'parking-south': { x: 640, y: 550 },
}

const AERIAL_HOTSPOTS: Array<{ id: string; x: number; y: number; w: number; h: number; label: string }> = [
  { id: 'main-gate', x: 398, y: 132, w: 180, h: 60, label: 'Main Entrance / Gate' },
  { id: 'main-academic', x: 430, y: 198, w: 235, h: 165, label: 'College of Engineering & Visual Arts' },
  { id: 'padmabhushan', x: 375, y: 310, w: 115, h: 120, label: 'Padmabhushan Bldg.' },
  { id: 'sports-complex', x: 400, y: 405, w: 215, h: 135, label: 'Sports Complex & Gymnasium' },
  { id: 'turf', x: 622, y: 105, w: 170, h: 110, label: 'Vasantdada Patil Turf' },
]

export function CampusMap({
  places,
  facilities = [],
  category = 'all',
  mapStyle = 'vector',
  selectedId,
  selectedFacilityId = null,
  onSelect,
  onFacilitySelect,
  zoomNonce = 0,
  route = null,
  routeIndoorHint = null,
  onOpenRouteIndoor,
  userLocation = null,
  onRequestLocation,
}: CampusMapProps) {
  const stageW = mapStyle === 'aerial' ? AERIAL_W : MAP_W
  const stageH = mapStyle === 'aerial' ? AERIAL_H : MAP_H
  const wrapRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [viewBox, setViewBox] = useState<ViewBox>(() =>
    mapStyle === 'aerial' ? INITIAL_VIEW : { x: 0, y: 0, w: MAP_W, h: MAP_H },
  )
  const viewBoxRef = useRef(viewBox)
  const [markup, setMarkup] = useState('')
  const [mapLoading, setMapLoading] = useState(true)
  const [mapError, setMapError] = useState<string | null>(null)
  const [mapAttempt, setMapAttempt] = useState(0)
  const [panning, setPanning] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null)
  const animationRef = useRef(0)
  const hoverFrameRef = useRef(0)
  const didDragRef = useRef(false)
  const initialFramingAppliedRef = useRef(false)
  const panRef = useRef<{
    pointerId: number
    startBox: ViewBox
    startSvg: { x: number; y: number }
    startClient: { x: number; y: number }
    inverse: DOMMatrix
    moved: boolean
  } | null>(null)

  useEffect(() => {
    viewBoxRef.current = viewBox
  }, [viewBox])

  useEffect(() => {
    let active = true
    setMapLoading(true)
    setMapError(null)
    fetch(publicUrl('campus-map.svg'))
      .then((response) => {
        if (!response.ok) throw new Error(`campus-map.svg failed (${response.status})`)
        return response.text()
      })
      .then((text) => {
        if (!active) return
        const inner = text
          .replace(/<\?xml[\s\S]*?\?>/i, '')
          .replace(/<!--[\s\S]*?-->/g, '')
          .replace(/^[\s\S]*?<svg[^>]*>/i, '')
          .replace(/<\/svg>\s*$/i, '')
        setMarkup(inner)
        setMapLoading(false)
      })
      .catch((reason: unknown) => {
        if (!active) return
        setMapError(reason instanceof Error ? reason.message : 'Unable to load the campus map')
        setMapLoading(false)
      })
    return () => {
      active = false
    }
  }, [mapAttempt])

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

  const animateTo = useCallback((target: ViewBox, duration = 520) => {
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

  const fitToBox = useCallback(
    (bbox: { x: number; y: number; width: number; height: number }, duration = 560) => {
      const svg = svgRef.current
      if (!svg) return
      const rect = svg.getBoundingClientRect()
      const aspect = rect.width > 0 && rect.height > 0 ? rect.width / rect.height : stageW / stageH
      let targetW = bbox.width + FIT_PADDING * 2
      let targetH = bbox.height + FIT_PADDING * 2
      if (targetW / targetH < aspect) targetW = targetH * aspect
      else targetH = targetW / aspect
      const minFitW = mapStyle === 'aerial' ? 360 : MIN_FIT_W
      if (targetW < minFitW) {
        targetW = minFitW
        targetH = targetW / aspect
      }
      const cx = bbox.x + bbox.width / 2
      const cy = bbox.y + bbox.height / 2
      animateTo(
        clampView({ x: cx - targetW / 2, y: cy - targetH / 2, w: targetW, h: targetH }, stageW, stageH),
        duration,
      )
    },
    [animateTo, stageW, stageH, mapStyle],
  )

  const fitToPlace = useCallback(
    (id: string, duration = 560) => {
      const svg = svgRef.current
      if (!svg) return
      const element = svg.querySelector<SVGGraphicsElement>(
        `[data-building-id="${CSS.escape(id)}"]`,
      )
      if (!element) return
      let bbox: DOMRect
      try {
        bbox = element.getBBox()
      } catch {
        return
      }
      if (!bbox.width || !bbox.height) return
      fitToBox(bbox, duration)
    },
    [fitToBox],
  )

  const previousStyleRef = useRef(mapStyle)
  useEffect(() => {
    if (previousStyleRef.current === mapStyle) return
    previousStyleRef.current = mapStyle
    cancelAnimationFrame(animationRef.current)
    const next = computeWholeCampusView(svgRef.current, mapStyle)
    viewBoxRef.current = next
    setViewBox(next)
  }, [mapStyle])

  useEffect(() => {
    if (initialFramingAppliedRef.current) return
    if (mapStyle === 'vector' && !markup) return
    initialFramingAppliedRef.current = true
    if (selectedId || route) return
    const next = computeWholeCampusView(svgRef.current, mapStyle)
    viewBoxRef.current = next
    setViewBox(next)
  }, [markup, selectedId, route, mapStyle])

  useEffect(() => {
    if (!selectedId) return
    fitToPlace(selectedId)
  }, [selectedId, fitToPlace, markup])

  const fitToRoute = useCallback(
    (points: [number, number][], duration = 620) => {
      if (points.length === 0) return
      const svg = svgRef.current
      if (!svg) return
      const xs = points.map((point) => point[0])
      const ys = points.map((point) => point[1])
      const minX = Math.min(...xs)
      const maxX = Math.max(...xs)
      const minY = Math.min(...ys)
      const maxY = Math.max(...ys)
      const rect = svg.getBoundingClientRect()
      // Below 1120 px the left panel overlays the map instead of taking a column.
      // Keep the route centred in the part of the map the panel does not cover.
      let insetLeft = 0
      const overlayPanel = document.querySelector<HTMLElement>('.panel--left')
      if (overlayPanel) {
        const panelStyle = window.getComputedStyle(overlayPanel)
        const panelRect = overlayPanel.getBoundingClientRect()
        if (panelStyle.position === 'fixed' && panelRect.width > 0) {
          insetLeft = Math.min(panelRect.right, rect.width * 0.5)
        }
      }
      const availableWidth = Math.max(rect.width - insetLeft, 160)
      const aspect = rect.width > 0 && rect.height > 0 ? rect.width / rect.height : MAP_W / MAP_H
      // The SVG fills the viewport with preserveAspectRatio, so size the viewBox
      // for the full viewport and scale it until the padded route fits the
      // visible strip beside the overlay panel.
      let targetW = Math.max(
        (maxX - minX + FIT_PADDING * 2) * (rect.width / availableWidth),
        (maxY - minY + FIT_PADDING * 2) * aspect,
        MIN_FIT_W,
      )
      if (targetW > MAX_W) targetW = MAX_W
      const targetH = targetW / aspect
      const cx = (minX + maxX) / 2
      const cy = (minY + maxY) / 2
      const visibleCenterX = insetLeft + availableWidth / 2
      const x = cx - (visibleCenterX / rect.width) * targetW
      animateTo(clampView({ x, y: cy - targetH / 2, w: targetW, h: targetH }), duration)
    },
    [animateTo],
  )

  useEffect(() => {
    if (!route) return
    fitToRoute(route.points)
    // The route key changes only when the planned path changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route?.key, fitToRoute])

  useEffect(() => {
    if (!selectedId || zoomNonce === 0) return
    fitToPlace(selectedId, 420)
  }, [zoomNonce, selectedId, fitToPlace])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    svg.querySelectorAll<SVGElement>('[data-building-id]').forEach((element) => {
      element.classList.toggle(
        'is-selected',
        element.getAttribute('data-building-id') === selectedId,
      )
    })
  }, [selectedId, markup])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const current = viewBoxRef.current
      const cursor = toSvgPoint(event.clientX, event.clientY)
      const factor = event.deltaY > 0 ? 1.14 : 0.88
      const nextW = clamp(current.w * factor, MIN_W, MAX_W)
      const scale = nextW / current.w
      const next = clampView(
        {
          x: cursor.x - (cursor.x - current.x) * scale,
          y: cursor.y - (cursor.y - current.y) * scale,
          w: nextW,
          h: current.h * scale,
        },
        stageW,
        stageH,
      )
      viewBoxRef.current = next
      setViewBox(next)
    }
    svg.addEventListener('wheel', onWheel, { passive: false })
    return () => svg.removeEventListener('wheel', onWheel)
  }, [toSvgPoint, stageW, stageH])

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
      const next = clampView(
        {
          x: pan.startBox.x + dx,
          y: pan.startBox.y + dy,
          w: pan.startBox.w,
          h: pan.startBox.h,
        },
        stageW,
        stageH,
      )
      viewBoxRef.current = next
      setViewBox(next)
      return
    }

    const target = event.target as Element
    const element = target.closest('[data-building-id]')
    if (!element) {
      if (hover) setHover(null)
      return
    }
    const id = element.getAttribute('data-building-id')
    if (!id) return
    cancelAnimationFrame(hoverFrameRef.current)
    const { clientX, clientY } = event
    hoverFrameRef.current = requestAnimationFrame(() => setHover({ id, x: clientX, y: clientY }))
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
    // the release position so marker clicks keep working for real pointers.
    const direct = (event.target as Element).closest('[data-building-id]')
    const underPointer = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest('[data-building-id]')
    const element = direct ?? underPointer
    const id = element?.getAttribute('data-building-id')
    if (id) onSelect(id)
  }

  const handleKeyDown = (event: React.KeyboardEvent<SVGSVGElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    const element = (event.target as Element).closest('[data-building-id]')
    const id = element?.getAttribute('data-building-id')
    if (id) {
      event.preventDefault()
      onSelect(id)
    }
  }

  const zoomBy = (factor: number) => {
    const current = viewBoxRef.current
    const maxW = mapStyle === 'aerial' ? 1280 : MAX_W
    const nextW = clamp(current.w * factor, MIN_W, maxW)
    const scale = nextW / current.w
    const nextH = current.h * scale
    animateTo(
      clampView(
        {
          x: current.x + (current.w - nextW) / 2,
          y: current.y + (current.h - nextH) / 2,
          w: nextW,
          h: nextH,
        },
        stageW,
        stageH,
      ),
      260,
    )
  }

  const resetView = () => {
    setHover(null)
    animateTo(computeWholeCampusView(svgRef.current, mapStyle), 480)
  }

  const recentreView = () => {
    setHover(null)
    if (userLocation) {
      const coords =
        mapStyle === 'aerial'
          ? (AERIAL_PIN_COORDS[userLocation.placeId] ?? { x: 435, y: 180 })
          : { x: userLocation.x, y: userLocation.y }
      fitToBox({ x: coords.x - 140, y: coords.y - 140, width: 280, height: 280 }, 520)
      return
    }
    if (onRequestLocation) {
      onRequestLocation()
      return
    }
    animateTo(computeWholeCampusView(svgRef.current, mapStyle), 480)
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

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    svg.querySelectorAll<SVGElement>('[data-building-id]').forEach((element) => {
      const id = element.getAttribute('data-building-id')
      const place = places.find((entry) => entry.id === id)
      const visible = category === 'all' || place?.category === category
      element.classList.toggle('is-filtered-out', !visible)
    })
  }, [category, places, markup])

  const previousCategoryRef = useRef(category)

  useEffect(() => {
    if (!markup) return
    const svg = svgRef.current
    if (!svg) return
    const changed = previousCategoryRef.current !== category
    previousCategoryRef.current = category
    if (!changed) return
    if (category === 'all') {
      animateTo(computeWholeCampusView(svgRef.current, mapStyle), 480)
      return
    }
    const visible = Array.from(
      svg.querySelectorAll<SVGGraphicsElement>('[data-building-id]'),
    ).filter((element) => !element.classList.contains('is-filtered-out'))
    if (visible.length === 0) return
    const boxes = visible.flatMap((element) => {
      try {
        const box = element.getBBox()
        return box.width > 0 && box.height > 0 ? [box] : []
      } catch {
        return []
      }
    })
    if (boxes.length === 0) return
    const minX = Math.min(...boxes.map((box) => box.x))
    const minY = Math.min(...boxes.map((box) => box.y))
    const maxX = Math.max(...boxes.map((box) => box.x + box.width))
    const maxY = Math.max(...boxes.map((box) => box.y + box.height))
    fitToBox({ x: minX, y: minY, width: maxX - minX, height: maxY - minY }, 480)
  }, [category, markup, mapStyle, fitToBox, animateTo])

  const facilityMarkers = useMemo(
    () =>
      facilities
        .filter((facility) => {
          if (facility.positionStatus !== 'recorded' || !facility.mapPosition) return false
          if (category === 'all') return true
          const place = places.find((entry) => entry.id === facility.buildingId)
          return place?.category === category
        })
        .map((facility) => ({
          facility,
          x: facility.mapPosition!.x,
          y: facility.mapPosition!.y,
        })),
    [facilities, places, category],
  )

  const hoveredPlace = hover ? places.find((place) => place.id === hover.id) : null

  return (
    <div className={`map-wrap${mapStyle === 'aerial' ? ' map-wrap--aerial' : ''}${panning ? ' is-panning' : ''}`} ref={wrapRef}>
      <svg
        ref={svgRef}
        className={`campus-svg${selectedId ? ' has-selection' : ''}`}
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
        aria-label={
          route
            ? `Interactive outdoor campus map with a route from ${route.startNode.label} to ${route.endNode.label}. Drag to pan, scroll to zoom, and select a building for details.`
            : 'Interactive outdoor campus map. Drag to pan, scroll to zoom, and select a building for details.'
        }
      >
        {mapStyle === 'aerial' ? (
          <g className="aerial-layer">
            <image
              href={publicUrl('campus-aerial.jpg')}
              x={0}
              y={0}
              width={AERIAL_W}
              height={AERIAL_H}
              preserveAspectRatio="none"
            />
            {AERIAL_HOTSPOTS.map((spot) => (
              <rect
                key={spot.id}
                x={spot.x}
                y={spot.y}
                width={spot.w}
                height={spot.h}
                rx={16}
                fill="transparent"
                className="aerial-hotspot"
                data-building-id={spot.id}
                tabIndex={0}
                role="button"
                aria-label={spot.label}
              />
            ))}
          </g>
        ) : (
          <g dangerouslySetInnerHTML={{ __html: markup }} />
        )}
        {mapStyle === 'vector' && route && route.points.length > 1 && (
          <g className="route-overlay" aria-hidden="true">
            <polyline
              className="route-line route-line__casing"
              points={route.points.map((point) => point.join(',')).join(' ')}
            />
            <polyline
              className={`route-line${route.verified ? ' route-line--verified' : ' route-line--partial'}`}
              points={route.points.map((point) => point.join(',')).join(' ')}
            />
            <circle
              className="route-marker route-marker--start"
              cx={route.points[0][0]}
              cy={route.points[0][1]}
              r={8}
            />
            <circle
              className="route-marker route-marker--end-halo"
              cx={route.points[route.points.length - 1][0]}
              cy={route.points[route.points.length - 1][1]}
              r={17}
            />
            <circle
              className="route-marker route-marker--end"
              cx={route.points[route.points.length - 1][0]}
              cy={route.points[route.points.length - 1][1]}
              r={8}
            />
            {routeIndoorHint && onOpenRouteIndoor && (
              <g
                className="route-indoor-pill"
                transform={`translate(${route.points[route.points.length - 1][0]}, ${
                  route.points[route.points.length - 1][1] + 24
                })`}
                role="button"
                tabIndex={0}
                aria-label={routeIndoorHint}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation()
                  onOpenRouteIndoor()
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return
                  event.preventDefault()
                  onOpenRouteIndoor()
                }}
              >
                <rect
                  x={-Math.max(125, Math.round((routeIndoorHint.length * 6.4 + 34) / 2))}
                  y={-13}
                  width={Math.max(250, Math.round(routeIndoorHint.length * 6.4 + 34))}
                  height={26}
                  rx={13}
                  fill="#1d4ed8"
                  stroke="#fffdf8"
                  strokeWidth={2}
                />
                <text x={0} y={3.5} textAnchor="middle" fill="#fffdf8" fontSize={10.5} fontWeight={800}>
                  {routeIndoorHint}
                </text>
              </g>
            )}
          </g>
        )}

        {mapStyle === 'vector' && facilityMarkers.length > 0 && (
          <g className="facility-layer" aria-label="Facilities with recorded map positions">
            {facilityMarkers.map(({ facility, x, y }) => (
              <g
                key={facility.id}
                className={`facility-marker${selectedFacilityId === facility.id ? ' is-selected' : ''}`}
                data-facility-id={facility.id}
                role="button"
                tabIndex={0}
                aria-label={`${facility.label} in ${facility.buildingId}. Recorded map position.`}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation()
                  onFacilitySelect?.(facility.id)
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return
                  event.preventDefault()
                  onFacilitySelect?.(facility.id)
                }}
              >
                <circle className="facility-marker__dot" cx={x} cy={y} r={13} />
                <text className="facility-marker__code" x={x} y={y + 3.5} textAnchor="middle">
                  {facilityCode(facility.label)}
                </text>
                <text className="facility-marker__label" x={x + 19} y={y + 3.5}>
                  {facility.label}
                </text>
                <title>{facility.label} · recorded map position</title>
              </g>
            ))}
          </g>
        )}

        {mapStyle === 'vector' && (
        <g className="campus-callout-layer" aria-hidden="true">
          {LANDMARK_BADGES.map((badge) => {
            if (badge.id === 'main-gate' && userLocation?.placeId === 'main-gate') return null
            const place = places.find((entry) => entry.id === badge.id)
            if (!place) return null
            if (category !== 'all' && place.category !== category) return null
            return (
              <g
                key={badge.id}
                className={`campus-callout${selectedId === badge.id ? ' is-selected' : ''}`}
                transform={`translate(${badge.x}, ${badge.y})`}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation()
                  onSelect(badge.id)
                }}
              >
                <circle cx={0} cy={2} r={17} fill="rgba(15, 23, 42, 0.2)" />
                <circle cx={0} cy={0} r={16} fill="#ffffff" stroke="#e2e8f0" strokeWidth={1.5} />
                <circle cx={0} cy={0} r={12} fill={badge.bg} />
                {badge.kind === 'college' || badge.kind === 'building' ? (
                  <path
                    d="M-5.5 4.5 H5.5 M-4.5 4.5 V-1 L0 -4 L4.5 -1 V4.5 M-1.5 4.5 V1.5 H1.5 V4.5"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : badge.kind === 'sports' ? (
                  <path
                    d="M-4 -4 H4 V-0.5 C4 1.8 2.2 3.2 0 3.2 C-2.2 3.2 -4 1.8 -4 -0.5 Z M0 3.2 V5.5 M-2.8 5.5 H2.8"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : badge.kind === 'turf' ? (
                  <g fill="none" stroke="#ffffff" strokeWidth={1.4}>
                    <circle cx={0} cy={0} r={5.4} />
                    <path d="M-2.2 -1.2 L0 -2.8 L2.2 -1.2 L1.4 1.5 H-1.4 Z" fill="#ffffff" />
                  </g>
                ) : (
                  <path
                    d="M0 -5 C-2.6 -5 -4.6 -3 -4.6 -0.5 C-4.6 2.5 0 6 0 6 C0 6 4.6 2.5 4.6 -0.5 C4.6 -3 2.6 -5 0 -5 Z"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                )}
                <title>{badge.label}</title>
              </g>
            )
          })}
        </g>
        )}

        {userLocation && (() => {
          const coords =
            mapStyle === 'aerial'
              ? (AERIAL_PIN_COORDS[userLocation.placeId] ?? { x: 435, y: 180 })
              : { x: userLocation.x, y: userLocation.y }
          const pinScale = mapStyle === 'aerial' ? 0.78 : 1
          const pinText = userLocation.label ? `You are here · ${userLocation.label}` : 'You are here'
          const pillW = Math.max(106, Math.round(pinText.length * 6.4 + 22))
          return (
          <g
            className="user-pin-layer"
            transform={`translate(${coords.x}, ${coords.y}) scale(${pinScale})`}
            aria-label={`Your current location: ${userLocation.label}`}
          >
            <defs>
              <linearGradient id="user-pin-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff4d4d" />
                <stop offset="55%" stopColor="#ef2323" />
                <stop offset="100%" stopColor="#b91c1c" />
              </linearGradient>
            </defs>
            <ellipse
              className="user-pin__pulse"
              cx={0}
              cy={0}
              rx={24}
              ry={7}
              fill="none"
              stroke="#ef2323"
              strokeWidth={2.4}
            />
            <ellipse
              className="user-pin__ring"
              cx={0}
              cy={0}
              rx={20}
              ry={5.5}
              fill="none"
              stroke="#e11d1d"
              strokeWidth={2.6}
            />
            <path
              className="user-pin__body"
              d="M0 0 C-10 -15 -22 -27 -22 -40 C-22 -52.15 -12.15 -62 0 -62 C12.15 -62 22 -52.15 22 -40 C22 -27 10 -15 0 0 Z"
              fill="url(#user-pin-grad)"
              stroke="#991b1b"
              strokeWidth={2}
            />
            <circle cx={0} cy={-40} r={8.8} fill="#ffffff" />
            <g transform="translate(0, -74)">
              <rect
                x={-pillW / 2}
                y={-14}
                width={pillW}
                height={23}
                rx={11.5}
                fill="#14253b"
                stroke="#fffdf8"
                strokeWidth={1.7}
              />
              <text
                x={0}
                y={1}
                textAnchor="middle"
                fill="#fffdf8"
                fontSize={10}
                fontWeight={800}
                letterSpacing={0.2}
              >
                {pinText}
              </text>
            </g>
            <title>{`You are here: ${userLocation.label}`}</title>
          </g>
          )
        })()}
      </svg>

      {mapStyle === 'vector' && mapLoading && (
        <div className="map-state" role="status">
          <span className="spinner" aria-hidden="true" />
          <p>Loading the traced campus map…</p>
        </div>
      )}

      {mapStyle === 'vector' && mapError && (
        <div className="map-state map-state--error" role="alert">
          <Icon name="warning" size={24} />
          <p>{mapError}</p>
          <button type="button" className="btn btn--small" onClick={() => setMapAttempt((value) => value + 1)}>
            Retry
          </button>
        </div>
      )}

      {(mapStyle === 'aerial' || (!mapLoading && !mapError)) && (
        <>
          <button
            type="button"
            className={`map-recentre-btn${userLocation ? ' has-location' : ''}`}
            onClick={recentreView}
            aria-label={userLocation ? `Recentre map on ${userLocation.label}` : 'Share location and recentre'}
            title={userLocation ? `Recentre on ${userLocation.label}` : 'Share location & recentre'}
          >
            <Icon name="locate" size={16} />
            <span>Recentre</span>
          </button>

          <div className="map-controls" role="group" aria-label="Map zoom controls">
            <button
              type="button"
              className="map-control"
              onClick={recentreView}
              aria-label={userLocation ? 'Recentre on my location' : 'Set my location'}
              title={userLocation ? 'Recentre on my location' : 'Set my location'}
            >
              <Icon name="locate" size={18} />
            </button>
            <button type="button" className="map-control" onClick={() => zoomBy(0.8)} aria-label="Zoom in" title="Zoom in">
              <Icon name="plus" size={18} />
            </button>
            <button type="button" className="map-control" onClick={() => zoomBy(1.25)} aria-label="Zoom out" title="Zoom out">
              <Icon name="minus" size={18} />
            </button>
            <button type="button" className="map-control" onClick={resetView} aria-label="Fit the whole campus" title="Fit campus">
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

          {!selectedId && mapStyle === 'vector' && (
            <div className="map-hint" aria-hidden="true">
              <Icon name="locate" size={14} />
              <span>Drag to pan · Scroll or use ± to zoom</span>
            </div>
          )}
        </>
      )}

      {hoveredPlace && (
        <div
          className="map-tooltip"
          style={{ left: hover!.x + 16, top: hover!.y + 16 }}
          role="tooltip"
        >
          <span className="map-tooltip__abbr">{hoveredPlace.abbr}</span>
          <span className="map-tooltip__name">{hoveredPlace.shortName}</span>
        </div>
      )}
    </div>
  )
}
