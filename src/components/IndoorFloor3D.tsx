import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { MapControls } from 'three/examples/jsm/controls/MapControls.js'
import type { IndoorFloor, IndoorRoom } from '../types'
import {
  buildIndoorFloor3DScene,
  floorImgToWorld,
  getIndoorRouteMidpoint,
  rebuildIndoorRoute3D,
  type Floor3DConfig,
  type IndoorFloor3DHandles,
} from '../lib/indoorFloor3dScene'
import type { GroundRouteResult } from '../lib/indoorRouting'
import { Icon } from './Icon'

interface IndoorFloor3DProps {
  floor: IndoorFloor
  config: Floor3DConfig
  selectedRoomId: string | null
  indoorStartId?: string | null
  indoorRoute?: GroundRouteResult | null
  onSelectRoom: (room: IndoorRoom) => void
}

function getOpeningOffset(baseOffset: [number, number, number], aspect: number) {
  const vec = new THREE.Vector3(baseOffset[0], baseOffset[1], baseOffset[2])
  const scale = aspect < 0.85 ? Math.min(1.38, 0.86 / Math.max(aspect, 0.45)) : 1
  return vec.multiplyScalar(scale)
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export function IndoorFloor3D({
  floor,
  config,
  selectedRoomId,
  indoorStartId = null,
  indoorRoute = null,
  onSelectRoom,
}: IndoorFloor3DProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasHostRef = useRef<HTMLDivElement>(null)
  const compassRef = useRef<HTMLDivElement>(null)
  const calloutRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const userBadgeRef = useRef<HTMLDivElement>(null)
  const routeBadgeRef = useRef<HTMLDivElement>(null)

  const sceneHandlesRef = useRef<IndoorFloor3DHandles | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const controlsRef = useRef<MapControls | null>(null)
  const flyAnimRef = useRef<number>(0)

  const [panning, setPanning] = useState(false)
  const [dragMode, setDragMode] = useState<'rotate' | 'pan'>('rotate')
  const [webglError, setWebglError] = useState<string | null>(null)
  const [hover, setHover] = useState<{ room: IndoorRoom; anchorId: string; x: number; y: number } | null>(
    null,
  )

  const roomMap = useMemo(
    () => new Map(floor.rooms.map((room) => [room.id, room])),
    [floor.rooms],
  )
  const roomMapRef = useRef(roomMap)
  roomMapRef.current = roomMap

  const configRef = useRef(config)
  configRef.current = config

  const activePin = useMemo(() => {
    const anchor = indoorStartId
      ? config.rooms.find((room) => room.roomId === indoorStartId) ?? null
      : null
    if (anchor) {
      return {
        x: anchor.cx,
        y: anchor.cy,
        z: anchor.height + 0.5,
        label: `You are here · ${anchor.title}`,
      }
    }
    return {
      x: config.userPin.x,
      y: config.userPin.y,
      z: 0.5,
      label: config.userPin.label,
    }
  }, [config, indoorStartId])
  const activePinRef = useRef(activePin)
  activePinRef.current = activePin

  const selectedRoomIdRef = useRef(selectedRoomId)
  selectedRoomIdRef.current = selectedRoomId
  const indoorRouteRef = useRef(indoorRoute)
  indoorRouteRef.current = indoorRoute
  const hoveredAnchorIdRef = useRef<string | null>(null)
  hoveredAnchorIdRef.current = hover?.anchorId ?? null

  const onSelectRoomRef = useRef(onSelectRoom)
  onSelectRoomRef.current = onSelectRoom

  const flyTo = useCallback(
    (target: THREE.Vector3, offset: THREE.Vector3, duration = 560) => {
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
        if (t < 1) flyAnimRef.current = requestAnimationFrame(tick)
      }
      flyAnimRef.current = requestAnimationFrame(tick)
    },
    [],
  )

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
    renderer.toneMappingExposure = 1.06
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#1a2c1e')
    scene.fog = new THREE.FogExp2('#1a2c1e', 0.00022)

    const aspect = (host.clientWidth || 800) / Math.max(host.clientHeight || 600, 1)
    const camera = new THREE.PerspectiveCamera(40, aspect, 15, 5000)
    const defaultTarget = floorImgToWorld(config.defaultTarget[0], config.defaultTarget[1], config, 0)
    camera.position.copy(defaultTarget).add(getOpeningOffset(config.defaultOffset, aspect))
    cameraRef.current = camera

    const controls = new MapControls(camera, renderer.domElement)
    controls.target.copy(defaultTarget)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enableRotate = true
    controls.screenSpacePanning = false
    controls.minDistance = 115
    controls.maxDistance = 1600
    controls.minAzimuthAngle = -Infinity
    controls.maxAzimuthAngle = Infinity
    controls.minPolarAngle = 0.22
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

    const hemi = new THREE.HemisphereLight('#f0f9ff', '#274225', 1.08)
    scene.add(hemi)

    const sun = new THREE.DirectionalLight('#fffaf0', 1.85)
    sun.position.set(-480, 780, 520)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.near = 150
    sun.shadow.camera.far = 2400
    sun.shadow.camera.left = -750
    sun.shadow.camera.right = 750
    sun.shadow.camera.top = 750
    sun.shadow.camera.bottom = -750
    sun.shadow.bias = -0.0005
    scene.add(sun)

    const rim = new THREE.DirectionalLight('#bae6fd', 0.45)
    rim.position.set(520, 420, -480)
    scene.add(rim)

    const handles = buildIndoorFloor3DScene(config)
    scene.add(handles.root)
    sceneHandlesRef.current = handles

    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2()
    let downPos = { x: 0, y: 0 }

    const pickRoom = (clientX: number, clientY: number): { roomId: string; anchorId: string } | null => {
      const rect = renderer.domElement.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return null
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointerNdc, camera)
      const hits = raycaster.intersectObjects(handles.clickableMeshes, false)
      for (const hit of hits) {
        const roomId = hit.object.userData.roomId as string | undefined
        const anchorId = hit.object.userData.anchorId as string | undefined
        if (roomId && anchorId) return { roomId, anchorId }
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
      const picked = pickRoom(event.clientX, event.clientY)
      if (!picked) return
      const room = roomMapRef.current.get(picked.roomId)
      if (room) onSelectRoomRef.current(room)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.buttons !== 0) {
        setHover(null)
        return
      }
      const picked = pickRoom(event.clientX, event.clientY)
      const room = picked ? roomMapRef.current.get(picked.roomId) : undefined
      renderer.domElement.style.cursor = room ? 'pointer' : ''
      if (room && picked) {
        setHover({ room, anchorId: picked.anchorId, x: event.clientX, y: event.clientY })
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
    const startClock = performance.now()
    let rafId = 0

    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop)
      controls.update()

      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -420, 420)
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -520, 520)
      controls.target.y = 0

      const elapsed = (now - startClock) * 0.001
      const pulsePhase = elapsed % 1.8
      const ringScale = 0.85 + pulsePhase * 0.88
      handles.userPinRing.scale.set(ringScale, ringScale, 1)
      ;(handles.userPinRing.material as THREE.MeshBasicMaterial).opacity = Math.max(
        0,
        0.82 * (1 - pulsePhase / 1.8),
      )

      if (handles.selectionRing.visible) {
        const selScale = 0.9 + (elapsed % 1.5) * 0.95
        handles.selectionRing.scale.set(selScale, selScale, 1)
        ;(handles.selectionRing.material as THREE.MeshBasicMaterial).opacity = Math.max(
          0,
          0.92 * (1 - (elapsed % 1.5) / 1.5),
        )
      }

      renderer.render(scene, camera)

      const w = host.clientWidth
      const h = host.clientHeight
      if (w <= 0 || h <= 0) return

      const cfg = configRef.current
      const placedRects: Array<{ x1: number; y1: number; x2: number; y2: number }> = []

      if (userBadgeRef.current) {
        const pin = activePinRef.current
        tempVec.copy(floorImgToWorld(pin.x, pin.y, cfg, pin.z + 43.5)).project(camera)
        const showPinBadge = !indoorRouteRef.current || indoorRouteRef.current.points.length < 2
        if (tempVec.z <= 1 && tempVec.z >= -1 && showPinBadge) {
          const ux = (tempVec.x * 0.5 + 0.5) * w
          const uy = (-tempVec.y * 0.5 + 0.5) * h
          userBadgeRef.current.style.opacity = '1'
          userBadgeRef.current.style.transform = `translate3d(${ux.toFixed(1)}px, ${uy.toFixed(1)}px, 0) translate(-50%, -100%)`
          placedRects.push({ x1: ux - 84, y1: uy - 28, x2: ux + 84, y2: uy + 4 })
        } else {
          userBadgeRef.current.style.opacity = '0'
        }
      }

      const activeRoute = indoorRouteRef.current
      if (activeRoute && activeRoute.points.length >= 2 && routeBadgeRef.current) {
        const mid = getIndoorRouteMidpoint(activeRoute.points)
        if (mid) {
          tempVec.copy(floorImgToWorld(mid[0], mid[1], cfg, 22)).project(camera)
          if (tempVec.z <= 1 && tempVec.z >= -1) {
            const rx = (tempVec.x * 0.5 + 0.5) * w
            const ry = (-tempVec.y * 0.5 + 0.5) * h
            routeBadgeRef.current.style.opacity = '1'
            routeBadgeRef.current.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -100%)`
            placedRects.push({ x1: rx - 78, y1: ry - 36, x2: rx + 78, y2: ry + 4 })
          } else {
            routeBadgeRef.current.style.opacity = '0'
          }
        }
      }

      const activeRoomId = selectedRoomIdRef.current
      const hoveredAnchorId = hoveredAnchorIdRef.current
      const sorted = [...cfg.rooms].sort((a, b) => {
        const scoreA =
          (a.roomId === activeRoomId ? 1000 : a.id === hoveredAnchorId ? 500 : 0) + a.priority
        const scoreB =
          (b.roomId === activeRoomId ? 1000 : b.id === hoveredAnchorId ? 500 : 0) + b.priority
        return scoreB - scoreA
      })

      for (const anchor of sorted) {
        const el = calloutRefs.current.get(anchor.id)
        if (!el) continue
        const isSelected = anchor.roomId === activeRoomId
        const isHovered = anchor.id === hoveredAnchorId

        tempVec.copy(floorImgToWorld(anchor.cx, anchor.cy, cfg, anchor.height + 10)).project(camera)
        if (tempVec.z > 1 || tempVec.z < -1) {
          el.style.opacity = '0'
          el.style.pointerEvents = 'none'
          continue
        }

        const basePx = (tempVec.x * 0.5 + 0.5) * w
        const basePy = (-tempVec.y * 0.5 + 0.5) * h
        if (basePx < -40 || basePx > w + 40 || basePy < 20 || basePy > h + 20) {
          el.style.opacity = '0'
          el.style.pointerEvents = 'none'
          continue
        }

        const estW = Math.min(132, Math.max(54, anchor.title.length * 5.2 + 28))
        const estH = 22
        let px = basePx
        let py = basePy

        if (!isSelected && !isHovered) {
          const offsets: Array<[number, number]> = [
            [0, 0],
            [0, -22],
            [0, 22],
            [-30, -14],
            [30, -14],
            [0, -42],
            [0, 42],
            [-42, 0],
            [42, 0],
          ]
          for (const [ox, oy] of offsets) {
            const tx = basePx + ox
            const ty = basePy + oy
            const rect = {
              x1: tx - estW / 2 - 2,
              y1: ty - estH - 2,
              x2: tx + estW / 2 + 2,
              y2: ty + 2,
            }
            const overlaps = placedRects.some(
              (other) =>
                !(rect.x2 < other.x1 || rect.x1 > other.x2 || rect.y2 < other.y1 || rect.y1 > other.y2),
            )
            if (!overlaps) {
              px = tx
              py = ty
              break
            }
          }
        }

        placedRects.push({
          x1: px - estW / 2 - 2,
          y1: py - estH - 2,
          x2: px + estW / 2 + 2,
          y2: py + 2,
        })
        el.style.opacity = '1'
        el.style.pointerEvents = 'auto'
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -100%)`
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
  }, [config])

  useEffect(() => {
    const handles = sceneHandlesRef.current
    if (!handles) return
    handles.userPinGroup.position.copy(
      floorImgToWorld(activePin.x, activePin.y, config, activePin.z),
    )
    handles.userPinGroup.visible = !indoorRoute || indoorRoute.points.length < 2
  }, [activePin, config, indoorRoute])

  useEffect(() => {
    const handles = sceneHandlesRef.current
    if (!handles) return
    rebuildIndoorRoute3D(handles.routeGroup, indoorRoute, config)
    handles.userPinGroup.visible = !indoorRoute || indoorRoute.points.length < 2
    if (!indoorRoute || indoorRoute.points.length < 2) return

    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (const [px, py] of indoorRoute.points) {
      if (px < minX) minX = px
      if (px > maxX) maxX = px
      if (py < minY) minY = py
      if (py > maxY) maxY = py
    }
    const cx = (minX + maxX) / 2
    const cy = (minY + maxY) / 2
    const span = Math.max(maxX - minX, maxY - minY, 160)
    const dist = THREE.MathUtils.clamp(span * 1.4, 290, 820)
    const dir = new THREE.Vector3(-0.34, 0.72, 0.6).normalize()
    flyTo(floorImgToWorld(cx, cy, config, 0), dir.multiplyScalar(dist), 600)
  }, [indoorRoute, config, flyTo])

  useEffect(() => {
    const handles = sceneHandlesRef.current
    if (!handles) return

    handles.rooms.forEach((visual, id) => {
      const isSelected = visual.anchor.roomId === selectedRoomId
      const isHovered = id === hover?.anchorId
      if (isSelected) {
        visual.topMat.emissive.setHex(0xd97706)
        visual.topMat.emissiveIntensity = 0.34
        visual.wallMat.emissive.setHex(0xd97706)
        visual.wallMat.emissiveIntensity = 0.36
        if (visual.isCirculation) {
          visual.topMat.opacity = 0.38
          visual.wallMat.opacity = 0.38
        }
        visual.edgeMat.color.setHex(0xf59e0b)
        visual.edgeMat.opacity = 1
      } else if (isHovered) {
        visual.topMat.emissive.setHex(0x2563eb)
        visual.topMat.emissiveIntensity = 0.22
        visual.wallMat.emissive.setHex(0x2563eb)
        visual.wallMat.emissiveIntensity = 0.24
        if (visual.isCirculation) {
          visual.topMat.opacity = 0.24
          visual.wallMat.opacity = 0.24
        }
        visual.edgeMat.color.setHex(0x2563eb)
        visual.edgeMat.opacity = 0.92
      } else {
        visual.topMat.emissive.setHex(0x000000)
        visual.topMat.emissiveIntensity = 0
        visual.wallMat.emissive.setHex(0x000000)
        visual.wallMat.emissiveIntensity = 0
        if (visual.isCirculation) {
          visual.topMat.opacity = 0.04
          visual.wallMat.opacity = 0.04
        }
        visual.edgeMat.color.setHex(visual.isCirculation ? 0x94a3b8 : 0xcbd5e1)
        visual.edgeMat.opacity = visual.isCirculation ? 0.16 : 0.9
      }
    })

    if (selectedRoomId) {
      const anchor = config.rooms.find((item) => item.roomId === selectedRoomId)
      if (anchor) {
        handles.selectionRing.position.copy(
          floorImgToWorld(anchor.cx, anchor.cy, config, anchor.height + 2),
        )
        handles.selectionRing.visible = true
        if (!indoorRoute) {
          const focusScale = anchor.height >= 28 ? 0.96 : 0.78
          const baseVec = new THREE.Vector3(...config.defaultOffset).multiplyScalar(focusScale)
          flyTo(floorImgToWorld(anchor.cx, anchor.cy, config, 0), baseVec, 560)
        }
      }
    } else {
      handles.selectionRing.visible = false
    }
  }, [selectedRoomId, hover, indoorRoute, config, flyTo])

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

  const recentreView = () => {
    setHover(null)
    const aspect = cameraRef.current?.aspect ?? 1.4
    const target = floorImgToWorld(config.defaultTarget[0], config.defaultTarget[1], config, 0)
    flyTo(target, getOpeningOffset(config.defaultOffset, aspect), 520)
  }

  return (
    <div
      className={`map-wrap map-wrap--3d ground-3d-wrap${panning ? ' is-panning' : ''}`}
      ref={wrapRef}
      role="application"
      aria-label={`Interactive 3D ${floor.label} floor map. Drag to rotate or pan, scroll to zoom, and click a room or callout pill for details.`}
    >
      <div className="map-3d-canvas" ref={canvasHostRef} />

      <div className="map-3d-overlays" aria-hidden="false">
        {config.rooms
          .filter((anchor) => anchor.id !== 'ground-open-to-sky')
          .map((anchor) => (
            <button
              key={anchor.id}
              type="button"
              ref={(el) => {
                if (el) calloutRefs.current.set(anchor.id, el)
                else calloutRefs.current.delete(anchor.id)
              }}
              className={`callout-3d callout-3d--indoor-room${selectedRoomId === anchor.roomId ? ' is-selected' : ''}`}
              onClick={() => {
                const room = roomMap.get(anchor.roomId)
                if (room) onSelectRoom(room)
              }}
            >
              <span className="callout-3d__icon" style={{ background: anchor.badgeBg, color: '#ffffff' }}>
                <Icon name={anchor.icon} size={10} />
              </span>
              <span className="callout-3d__body">
                <strong>{anchor.title}</strong>
              </span>
            </button>
          ))}

        {(!indoorRoute || indoorRoute.points.length < 2) && (
          <div className="user-pin-badge-3d" ref={userBadgeRef}>
            {activePin.label}
          </div>
        )}

        {indoorRoute && indoorRoute.points.length >= 2 && (
          <div className="route-walk-badge-3d" ref={routeBadgeRef}>
            <svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="9.5" cy="3.5" r="1.4" fill="#ffffff" stroke="none" />
              <path d="M7 8.5 L9.2 6.5 L11.5 8 L13.5 9 M9.2 6.5 L8.5 11 L6.5 15.5 M8.5 11 L11.5 13 L11.5 16" />
            </svg>
            <span>
              <strong>Indicative walk</strong>
              <small>{indoorRoute.stepsCount} segments · Follow signage</small>
            </span>
          </div>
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
            className="map-recentre-btn has-location"
            onClick={recentreView}
            aria-label={`Recentre ${floor.label} floor 3D view`}
            title={`Recentre on ${floor.label} floor`}
          >
            <Icon name="locate" size={16} />
            <span>Recentre</span>
          </button>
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
