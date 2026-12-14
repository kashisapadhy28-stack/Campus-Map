import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { MapControls } from 'three/examples/jsm/controls/MapControls.js'
import type { CampusFacility, CampusPlace, PlannedRoute, UserLocation } from '../types'
import {
  buildCampus3DScene,
  LANDMARK_ANCHORS,
  rebuildRoute3D,
  svgToWorld,
  type Campus3DSceneHandles,
  type LandmarkAnchor,
} from '../lib/campus3dScene'
import { Icon } from './Icon'

interface CampusMapProps {
  places: CampusPlace[]
  facilities?: CampusFacility[]
  category?: string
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

const DEFAULT_TARGET = new THREE.Vector3(0, 0, 55)
const DEFAULT_OFFSET = new THREE.Vector3(-210, 510, 620)

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

const facilityCode = (label: string) =>
  label
    .split(/\s+/)
    .map((word) => word[0])
    .join('')
    .slice(0, 3)
    .toUpperCase()

export function CampusMap({
  places,
  facilities = [],
  category = 'all',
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
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasHostRef = useRef<HTMLDivElement>(null)
  const compassRef = useRef<HTMLDivElement>(null)
  const calloutRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const facilityRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const userBadgeRef = useRef<HTMLDivElement>(null)
  const indoorPillRef = useRef<HTMLButtonElement>(null)

  const sceneHandlesRef = useRef<Campus3DSceneHandles | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const controlsRef = useRef<MapControls | null>(null)
  const flyAnimRef = useRef<number>(0)

  const [panning, setPanning] = useState(false)
  const [dragMode, setDragMode] = useState<'rotate' | 'pan'>('rotate')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [webglError, setWebglError] = useState<string | null>(null)
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null)

  const placesRef = useRef(places)
  placesRef.current = places
  const userLocationRef = useRef(userLocation)
  userLocationRef.current = userLocation
  const routeRef = useRef(route)
  routeRef.current = route
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect

  const flyTo = useCallback(
    (target: THREE.Vector3, offset: THREE.Vector3, duration = 620) => {
      const camera = cameraRef.current
      const controls = controlsRef.current
      if (!camera || !controls) return
      cancelAnimationFrame(flyAnimRef.current)
      const fromTarget = controls.target.clone()
      const fromPos = camera.position.clone()
      const toPos = target.clone().add(offset)
      const start = performance.now()

      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        const k = easeInOutCubic(t)
        controls.target.lerpVectors(fromTarget, target, k)
        camera.position.lerpVectors(fromPos, toPos, k)
        controls.update()
        if (t < 1) {
          flyAnimRef.current = requestAnimationFrame(tick)
        }
      }
      flyAnimRef.current = requestAnimationFrame(tick)
    },
    [],
  )

  const visibleLandmarks = useMemo(
    () =>
      LANDMARK_ANCHORS.filter((anchor) => {
        if (anchor.id === 'main-gate' && userLocation?.placeId === 'main-gate') return false
        const place = places.find((entry) => entry.id === anchor.id)
        if (!place) return false
        return category === 'all' || place.category === category
      }),
    [places, category, userLocation?.placeId],
  )
  const visibleLandmarksRef = useRef(visibleLandmarks)
  visibleLandmarksRef.current = visibleLandmarks

  const facilityMarkers = useMemo(
    () =>
      facilities.filter((facility) => {
        if (facility.positionStatus !== 'recorded' || !facility.mapPosition) return false
        if (category === 'all') return true
        const place = places.find((entry) => entry.id === facility.buildingId)
        return place?.category === category
      }),
    [facilities, places, category],
  )
  const facilityMarkersRef = useRef(facilityMarkers)
  facilityMarkersRef.current = facilityMarkers

  useEffect(() => {
    const host = canvasHostRef.current
    if (!host) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    } catch (reason) {
      setWebglError(reason instanceof Error ? reason.message : '3D WebGL view is unavailable.')
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(host.clientWidth || 800, host.clientHeight || 600)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#1a2c1e')
    scene.fog = new THREE.FogExp2('#1a2c1e', 0.00024)

    const aspect = (host.clientWidth || 800) / Math.max(host.clientHeight || 600, 1)
    const camera = new THREE.PerspectiveCamera(40, aspect, 20, 6000)
    camera.position.copy(DEFAULT_TARGET).add(DEFAULT_OFFSET)
    cameraRef.current = camera

    const controls = new MapControls(camera, renderer.domElement)
    controls.target.copy(DEFAULT_TARGET)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enableRotate = true
    controls.screenSpacePanning = false
    controls.minDistance = 170
    controls.maxDistance = 1750
    controls.minAzimuthAngle = -Infinity
    controls.maxAzimuthAngle = Infinity
    controls.minPolarAngle = 0.25
    controls.maxPolarAngle = Math.PI / 2.2
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.PAN,
    }
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    }
    controls.update()
    controlsRef.current = controls

    const hemi = new THREE.HemisphereLight('#e0f2fe', '#2d4a2b', 0.95)
    scene.add(hemi)

    const sun = new THREE.DirectionalLight('#fff8eb', 2.05)
    sun.position.set(-540, 820, 480)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.near = 150
    sun.shadow.camera.far = 2600
    sun.shadow.camera.left = -950
    sun.shadow.camera.right = 950
    sun.shadow.camera.top = 750
    sun.shadow.camera.bottom = -750
    sun.shadow.bias = -0.0005
    scene.add(sun)

    const rim = new THREE.DirectionalLight('#bae6fd', 0.48)
    rim.position.set(600, 420, -480)
    scene.add(rim)

    const handles = buildCampus3DScene()
    scene.add(handles.root)
    sceneHandlesRef.current = handles

    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2()
    let downPos = { x: 0, y: 0 }

    const pickBuilding = (clientX: number, clientY: number): string | null => {
      const rect = renderer.domElement.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return null
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointerNdc, camera)
      const visibleMeshes = handles.buildingMeshes.filter((mesh) => mesh.visible)
      const hits = raycaster.intersectObjects(visibleMeshes, true)
      for (const hit of hits) {
        const id = hit.object.userData.buildingId as string | undefined
        if (id) return id
      }
      return null
    }

    const onPointerDown = (event: PointerEvent) => {
      cancelAnimationFrame(flyAnimRef.current)
      downPos = { x: event.clientX, y: event.clientY }
      setPanning(true)
    }

    const onPointerUp = (event: PointerEvent) => {
      setPanning(false)
      const moved = Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y)
      if (moved > 6 || event.button !== 0) return
      const id = pickBuilding(event.clientX, event.clientY)
      if (id) onSelectRef.current(id)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.buttons !== 0) {
        setHover(null)
        return
      }
      const id = pickBuilding(event.clientX, event.clientY)
      renderer.domElement.style.cursor = id ? 'pointer' : ''
      if (id) {
        setHover({ id, x: event.clientX, y: event.clientY })
      } else {
        setHover((prev) => (prev ? null : prev))
      }
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointerup', onPointerUp)
    renderer.domElement.addEventListener('pointermove', onPointerMove)

    const resizeObserver = new ResizeObserver(() => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (w <= 0 || h <= 0) return
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    })
    resizeObserver.observe(host)

    const tempVec = new THREE.Vector3()
    const projectEl = (el: HTMLElement | undefined | null, worldPos: THREE.Vector3, w: number, h: number) => {
      if (!el) return
      tempVec.copy(worldPos).project(camera)
      if (tempVec.z > 1 || tempVec.z < -1) {
        el.style.opacity = '0'
        el.style.pointerEvents = 'none'
        return
      }
      const px = (tempVec.x * 0.5 + 0.5) * w
      const py = (-tempVec.y * 0.5 + 0.5) * h
      el.style.opacity = '1'
      el.style.pointerEvents = 'auto'
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -100%)`
    }

    let rafId = 0
    const startClock = performance.now()
    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop)
      controls.update()

      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -700, 700)
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -460, 480)
      controls.target.y = 0

      if (handles.userPinGroup.visible) {
        const elapsed = (now - startClock) * 0.001
        const pulsePhase = elapsed % 1.8
        const s = 0.85 + pulsePhase * 0.9
        handles.userPinRing.scale.set(s, s, 1)
        const mat = handles.userPinRing.material as THREE.MeshBasicMaterial
        mat.opacity = Math.max(0, 0.85 * (1 - pulsePhase / 1.8))
      }

      renderer.render(scene, camera)

      const w = host.clientWidth
      const h = host.clientHeight
      if (w <= 0 || h <= 0) return

      for (const anchor of visibleLandmarksRef.current) {
        const el = calloutRefs.current.get(anchor.id)
        projectEl(el, svgToWorld(anchor.svgX, anchor.svgY, anchor.height), w, h)
      }

      for (const facility of facilityMarkersRef.current) {
        if (!facility.mapPosition) continue
        const el = facilityRefs.current.get(facility.id)
        projectEl(el, svgToWorld(facility.mapPosition.x, facility.mapPosition.y, 18), w, h)
      }

      const loc = userLocationRef.current
      if (loc && userBadgeRef.current) {
        projectEl(userBadgeRef.current, svgToWorld(loc.x, loc.y, 58), w, h)
      }

      const activeRoute = routeRef.current
      if (activeRoute && activeRoute.points.length > 1 && indoorPillRef.current) {
        const end = activeRoute.points[activeRoute.points.length - 1]
        projectEl(indoorPillRef.current, svgToWorld(end[0], end[1], 32), w, h)
      }

      if (compassRef.current) {
        const dx = camera.position.x - controls.target.x
        const dz = camera.position.z - controls.target.z
        const azimuthRad = Math.atan2(dx, dz)
        compassRef.current.style.transform = `rotate(${((-azimuthRad * 180) / Math.PI).toFixed(1)}deg)`
      }
    }

    rafId = requestAnimationFrame(renderLoop)

    return () => {
      cancelAnimationFrame(rafId)
      cancelAnimationFrame(flyAnimRef.current)
      resizeObserver.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      controls.dispose()
      for (const item of handles.disposables) item.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement)
      }
    }
  }, [])

  useEffect(() => {
    const handles = sceneHandlesRef.current
    if (!handles) return
    if (!userLocation) {
      handles.userPinGroup.visible = false
      return
    }
    const pos = svgToWorld(userLocation.x, userLocation.y, 0.8)
    handles.userPinGroup.position.copy(pos)
    handles.userPinGroup.visible = true
  }, [userLocation])

  useEffect(() => {
    const handles = sceneHandlesRef.current
    if (!handles) return
    rebuildRoute3D(handles.routeGroup, route)
    if (!route || route.points.length === 0) return

    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (const [px, py] of route.points) {
      if (px < minX) minX = px
      if (px > maxX) maxX = px
      if (py < minY) minY = py
      if (py > maxY) maxY = py
    }
    const cx = (minX + maxX) / 2
    const cy = (minY + maxY) / 2
    const span = Math.max(maxX - minX, maxY - minY, 220)
    const dist = THREE.MathUtils.clamp(span * 1.45, 340, 1050)
    const dir = DEFAULT_OFFSET.clone().normalize()
    flyTo(svgToWorld(cx, cy, 0), dir.multiplyScalar(dist), 640)
  }, [route, flyTo])

  useEffect(() => {
    const handles = sceneHandlesRef.current
    if (!handles) return
    handles.buildingGroups.forEach((group, id) => {
      const place = places.find((entry) => entry.id === id)
      const visible = category === 'all' || place?.category === category
      group.visible = visible

      const isSelected = id === selectedId
      group.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const mats = Array.isArray(child.material) ? child.material : [child.material]
          for (const mat of mats) {
            if (mat instanceof THREE.MeshStandardMaterial) {
              mat.emissive.setHex(isSelected ? 0xb45309 : 0x000000)
              mat.emissiveIntensity = isSelected ? 0.28 : 0
            }
          }
        }
      })
    })
  }, [category, places, selectedId])

  const prevCategoryRef = useRef(category)
  useEffect(() => {
    if (prevCategoryRef.current === category) return
    prevCategoryRef.current = category
    if (category === 'all') {
      flyTo(DEFAULT_TARGET, DEFAULT_OFFSET, 520)
      return
    }
    const matching = LANDMARK_ANCHORS.filter((anchor) => {
      const place = places.find((entry) => entry.id === anchor.id)
      return place?.category === category
    })
    if (matching.length === 0) return
    const avgX = matching.reduce((sum, item) => sum + item.svgX, 0) / matching.length
    const avgY = matching.reduce((sum, item) => sum + item.svgY, 0) / matching.length
    flyTo(svgToWorld(avgX, avgY, 0), DEFAULT_OFFSET.clone().multiplyScalar(0.68), 540)
  }, [category, places, flyTo])

  useEffect(() => {
    if (!selectedId) return
    const anchor = LANDMARK_ANCHORS.find((item) => item.id === selectedId)
    if (!anchor) return
    flyTo(svgToWorld(anchor.svgX, anchor.svgY, 0), DEFAULT_OFFSET.clone().multiplyScalar(0.56), 540)
  }, [selectedId, zoomNonce, flyTo])

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    if (dragMode === 'rotate') {
      controls.mouseButtons = {
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      }
      controls.touches = {
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }
    } else {
      controls.mouseButtons = {
        LEFT: THREE.MOUSE.PAN,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.ROTATE,
      }
      controls.touches = {
        ONE: THREE.TOUCH.PAN,
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      }
    }
    controls.update()
  }, [dragMode])

  const rotateBy = (angleRad: number) => {
    const camera = cameraRef.current
    const controls = controlsRef.current
    if (!camera || !controls) return
    const offset = camera.position.clone().sub(controls.target)
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), angleRad)
    flyTo(controls.target.clone(), offset, 360)
  }

  const zoomBy = (factor: number) => {
    const camera = cameraRef.current
    const controls = controlsRef.current
    if (!camera || !controls) return
    const offset = camera.position.clone().sub(controls.target)
    const nextLen = THREE.MathUtils.clamp(offset.length() * factor, 180, 1700)
    offset.setLength(nextLen)
    flyTo(controls.target.clone(), offset, 260)
  }

  const resetView = () => {
    setHover(null)
    flyTo(DEFAULT_TARGET, DEFAULT_OFFSET, 520)
  }

  const recentreView = () => {
    setHover(null)
    if (userLocation) {
      flyTo(
        svgToWorld(userLocation.x, userLocation.y, 0),
        DEFAULT_OFFSET.clone().multiplyScalar(0.45),
        520,
      )
      return
    }
    if (onRequestLocation) {
      onRequestLocation()
      return
    }
    resetView()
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

  const hoveredPlace = hover ? places.find((place) => place.id === hover.id) : null

  return (
    <div
      className={`map-wrap map-wrap--3d${panning ? ' is-panning' : ''}`}
      ref={wrapRef}
      role="application"
      aria-label={
        route
          ? `Interactive 3D campus map with a route from ${route.startNode.label} to ${route.endNode.label}. Drag to pan, right-drag to tilt or rotate, scroll to zoom.`
          : 'Interactive 3D campus map. Drag to pan, right-drag to tilt or rotate, scroll to zoom, and select a building for details.'
      }
    >
      <div className="map-3d-canvas" ref={canvasHostRef} />

      <div className="map-3d-overlays" aria-hidden="false">
        {visibleLandmarks.map((anchor) => (
          <button
            key={anchor.id}
            type="button"
            ref={(el) => {
              if (el) calloutRefs.current.set(anchor.id, el)
              else calloutRefs.current.delete(anchor.id)
            }}
            className={`callout-3d${selectedId === anchor.id ? ' is-selected' : ''}`}
            onClick={() => onSelect(anchor.id)}
          >
            <span className="callout-3d__icon" style={{ background: anchor.badgeBg }}>
              <CalloutIcon kind={anchor.kind} />
            </span>
            <span className="callout-3d__body">
              <strong>{anchor.title}</strong>
              {anchor.subtitle && <small>{anchor.subtitle}</small>}
            </span>
          </button>
        ))}

        {facilityMarkers.map((facility) => (
          <button
            key={facility.id}
            type="button"
            ref={(el) => {
              if (el) facilityRefs.current.set(facility.id, el)
              else facilityRefs.current.delete(facility.id)
            }}
            className={`facility-pill-3d${selectedFacilityId === facility.id ? ' is-selected' : ''}`}
            onClick={() => onFacilitySelect?.(facility.id)}
          >
            <span>{facilityCode(facility.label)}</span>
            <strong>{facility.label}</strong>
          </button>
        ))}

        {userLocation && (
          <div className="user-pin-badge-3d" ref={userBadgeRef}>
            You are here · {userLocation.label}
          </div>
        )}

        {route && routeIndoorHint && onOpenRouteIndoor && (
          <button
            type="button"
            className="route-indoor-pill-3d"
            ref={indoorPillRef}
            onClick={onOpenRouteIndoor}
          >
            {routeIndoorHint}
          </button>
        )}
      </div>

      <div className="compass-3d" aria-hidden="true" title="North">
        <div className="compass-3d__needle" ref={compassRef}>
          <svg viewBox="0 0 24 32" width="18" height="24">
            <path d="M12 2 L20 22 L12 17 L4 22 Z" fill="#ffffff" />
          </svg>
        </div>
        <span>N</span>
      </div>

      {webglError && (
        <div className="map-state map-state--error" role="alert">
          <Icon name="warning" size={24} />
          <p>{webglError}</p>
        </div>
      )}

      {!webglError && (
        <>
          <div className="map-drag-toggle" role="group" aria-label="Drag mode: Rotate or Pan">
            <button
              type="button"
              className={`map-drag-toggle__btn${dragMode === 'rotate' ? ' is-active' : ''}`}
              onClick={() => setDragMode('rotate')}
              aria-pressed={dragMode === 'rotate'}
            >
              Rotate 360°
            </button>
            <button
              type="button"
              className={`map-drag-toggle__btn${dragMode === 'pan' ? ' is-active' : ''}`}
              onClick={() => setDragMode('pan')}
              aria-pressed={dragMode === 'pan'}
            >
              Pan
            </button>
          </div>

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

          <div className="map-controls" role="group" aria-label="Map zoom and rotation controls">
            <button
              type="button"
              className="map-control"
              onClick={() => rotateBy(-Math.PI / 4)}
              aria-label="Rotate campus left"
              title="Rotate left 45°"
            >
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 9 A6 6 0 1 1 6.5 14.5" />
                <polyline points="4 4 4 9 9 9" />
              </svg>
            </button>
            <button
              type="button"
              className="map-control"
              onClick={() => rotateBy(Math.PI / 4)}
              aria-label="Rotate campus right"
              title="Rotate right 45°"
            >
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 9 A6 6 0 1 0 13.5 14.5" />
                <polyline points="16 4 16 9 11 9" />
              </svg>
            </button>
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
            <button type="button" className="map-control" onClick={resetView} aria-label="Reset 3D aerial view" title="Reset 3D view">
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

          {!selectedId && (
            <div className="map-hint" aria-hidden="true">
              <Icon name="locate" size={14} />
              <span>
                {dragMode === 'rotate'
                  ? 'Drag to rotate 360° · Right-drag to pan · Scroll to zoom'
                  : 'Drag to pan · Right-drag to rotate 360° · Scroll to zoom'}
              </span>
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

function CalloutIcon({ kind }: { kind: LandmarkAnchor['kind'] }) {
  switch (kind) {
    case 'college':
    case 'building':
      return (
        <svg viewBox="0 0 18 18" width="13" height="13" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 15 H16 M4 15 V6 L9 3 L14 6 V15 M7 15 V10.5 H11 V15" />
        </svg>
      )
    case 'sports':
      return (
        <svg viewBox="0 0 18 18" width="13" height="13" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 3 H13 V7.5 C13 10 11.2 11.5 9 11.5 C6.8 11.5 5 10 5 7.5 Z M9 11.5 V15 M6 15 H12" />
        </svg>
      )
    case 'turf':
      return (
        <svg viewBox="0 0 18 18" width="13" height="13" fill="none" stroke="#fff" strokeWidth="1.6">
          <circle cx="9" cy="9" r="6" />
          <polygon points="9,5.5 11.8,7.6 10.7,11 7.3,11 6.2,7.6" fill="#fff" stroke="none" />
        </svg>
      )
    case 'parking':
      return <span style={{ color: '#fff', fontSize: 10.5, fontWeight: 900, lineHeight: 1 }}>P</span>
    case 'gate':
      return (
        <svg viewBox="0 0 18 18" width="13" height="13" fill="none" stroke="#fff" strokeWidth="1.8">
          <path d="M9 2 C6.2 2 4 4.2 4 7 C4 10.8 9 16 9 16 C9 16 14 10.8 14 7 C14 4.2 11.8 2 9 2 Z" />
          <circle cx="9" cy="7" r="2" fill="#fff" stroke="none" />
        </svg>
      )
  }
}
