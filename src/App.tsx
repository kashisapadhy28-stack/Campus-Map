import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './styles/app.css'
import { AccessibilityPage } from './components/AccessibilityPage'
import { BrandPage } from './components/BrandPage'
import { BuildingPanel } from './components/BuildingPanel'
import { CampusMap } from './components/CampusMap'
import { DataModal } from './components/DataModal'
import { DirectionsPanel } from './components/DirectionsPanel'
import { FacilityPanel } from './components/FacilityPanel'
import { Icon } from './components/Icon'
import { IndoorDirectory } from './components/IndoorDirectory'
import { IndoorMap } from './components/IndoorMap'
import { Legend } from './components/Legend'
import { LocationPromptModal } from './components/LocationPromptModal'
import { PresentationPage } from './components/PresentationPage'
import { QrRegistryPage } from './components/QrRegistryPage'
import { RoomPanel } from './components/RoomPanel'
import { SearchPanel } from './components/SearchPanel'
import type { ExploreMode } from './components/ExploreTabs'
import { SignagePage } from './components/SignagePage'
import { useCampusData } from './hooks/useCampusData'
import { useIndoorData } from './hooks/useIndoorData'
import { useNavigationData } from './hooks/useNavigationData'
import { useQrRegistry } from './hooks/useQrRegistry'
import { planRoute } from './lib/routing'
import { buildSearchIndex } from './lib/search'
import type { CampusFacility, CampusSearchResult, IndoorRoom, QuickLink, UserLocation } from './types'

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false,
  )

  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)
    onChange()
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return matches
}

function readParam(name: string) {
  if (typeof window === 'undefined') return null
  return new URLSearchParams(window.location.search).get(name)
}

const readBuildingFromUrl = () => readParam('building')

/** Stable `to` token for a directions deep link: room ID, facility ID, or building ID. */
function destinationToken(result: CampusSearchResult) {
  if (result.roomId) return result.roomId
  if (result.kind === 'facility') return result.id.replace(/^facility:/, '')
  return result.buildingId
}

interface AppNotice {
  tone: 'info' | 'warning'
  title: string
  body: string
}

export default function App() {
  const page = readParam('page')
  const { campus, buildings, loading, error, retry } = useCampusData()
  const { indoor } = useIndoorData()
  const { navigation, error: navigationError } = useNavigationData()
  const { registry: qrRegistry, loading: qrLoading, error: qrError, retry: qrRetry } = useQrRegistry()
  const isCompact = useMediaQuery('(max-width: 1120px)')
  const [selectedId, setSelectedId] = useState<string | null>(readBuildingFromUrl)
  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(() => readParam('facility'))
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [leftOpen, setLeftOpen] = useState(
    () => !isCompact || Boolean(readParam('mode') || readParam('to')),
  )
  const [rightOpen, setRightOpen] = useState(() => !isCompact)
  const [dataOpen, setDataOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [zoomNonce, setZoomNonce] = useState(0)
  const [indoorOpen, setIndoorOpen] = useState(() => Boolean(readParam('floor') || readParam('room')))
  const [indoorFloorId, setIndoorFloorId] = useState(() => readParam('floor') ?? 'ground')
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(() => readParam('room'))
  const [roomQuery, setRoomQuery] = useState('')
  const [leftMode, setLeftMode] = useState<ExploreMode>('directions')
  const [mapStyle, setMapStyle] = useState<'aerial' | 'vector'>('aerial')
  const [navStartId, setNavStartId] = useState(() => readParam('from') ?? 'main-gate')
  const [pendingDestinationId, setPendingDestinationId] = useState<string | null>(() => readParam('to'))
  const [navDestination, setNavDestination] = useState<CampusSearchResult | null>(null)
  const includeIndicative = true
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null)
  const [locationModalOpen, setLocationModalOpen] = useState(false)
  const [locationBannerOpen, setLocationBannerOpen] = useState(true)
  const [gpsRequesting, setGpsRequesting] = useState(false)
  const [notice, setNotice] = useState<AppNotice | null>(null)
  const deepLinkChecked = useRef(false)
  const defaultPinAppliedRef = useRef(false)

  const places = useMemo(() => buildings?.buildings ?? [], [buildings])
  const selected = useMemo(
    () => places.find((place) => place.id === selectedId) ?? null,
    [places, selectedId],
  )
  const selectedFacility = useMemo(() => {
    if (!buildings || !selectedFacilityId) return null
    return buildings.facilities.find((facility) => facility.id === selectedFacilityId) ?? null
  }, [buildings, selectedFacilityId])
  const facilityPlace = useMemo(() => {
    if (!selectedFacility) return null
    return places.find((place) => place.id === selectedFacility.buildingId) ?? null
  }, [places, selectedFacility])
  const activeFloor = useMemo(() => {
    if (!indoor) return null
    return indoor.floors.find((floor) => floor.id === indoorFloorId) ?? indoor.floors[0] ?? null
  }, [indoor, indoorFloorId])
  const selectedRoom = useMemo(() => {
    if (!indoor || !selectedRoomId) return null
    for (const floor of indoor.floors) {
      const room = floor.rooms.find((entry) => entry.id === selectedRoomId)
      if (room) return room
    }
    return null
  }, [indoor, selectedRoomId])
  const buildingQrRecord = useMemo(() => {
    if (!qrRegistry || !selectedId) return null
    return (
      qrRegistry.records.find(
        (record) => record.kind === 'building' && record.buildingId === selectedId,
      ) ?? null
    )
  }, [qrRegistry, selectedId])
  const floorQrRecord = useMemo(() => {
    if (!qrRegistry || !indoor || !activeFloor) return null
    return (
      qrRegistry.records.find(
        (record) =>
          record.kind === 'floor' &&
          record.buildingId === indoor.buildingId &&
          record.floorId === activeFloor.id,
      ) ?? null
    )
  }, [qrRegistry, indoor, activeFloor])
  const roomQrRecord = useMemo(() => {
    if (!qrRegistry || !selectedRoomId) return null
    return (
      qrRegistry.records.find(
        (record) => record.kind === 'room' && record.roomId === selectedRoomId,
      ) ?? null
    )
  }, [qrRegistry, selectedRoomId])
  const searchIndex = useMemo(
    () =>
      buildings
        ? buildSearchIndex(places, buildings.facilities, indoor, buildings.categories)
        : [],
    [buildings, places, indoor],
  )
  const startResult = useMemo(
    () =>
      searchIndex.find(
        (result) => result.kind === 'building' && result.buildingId === navStartId,
      ) ?? null,
    [searchIndex, navStartId],
  )
  const routeState = useMemo(() => {
    if (!navigation || !navDestination) return null
    if (!startResult) {
      return {
        ok: false as const,
        failure: {
          reason: 'No routing node is recorded for this starting point.',
          detail: 'Choose another outdoor starting point, or add a verified entrance to the routing data.',
          indicativeAlternative: false,
          missing: ['A verified entrance or walkway node for the starting point'],
        },
      }
    }
    return planRoute({
      navigation,
      startPlaceId: startResult.buildingId,
      startLabel: startResult.title,
      destination: navDestination,
      includeIndicative,
    })
  }, [navigation, navDestination, startResult, includeIndicative])

  const effectiveMapStyle: 'aerial' | 'vector' =
    routeState?.ok || selectedFacilityId || category !== 'all' ? 'vector' : mapStyle

  // Validate deep links once the source data is available. Unknown IDs are
  // surfaced explicitly instead of being silently swapped for a default.
  useEffect(() => {
    if (!buildings || deepLinkChecked.current) return
    const wantsFloor = Boolean(readParam('floor'))
    const wantsRoom = Boolean(readParam('room'))
    if ((wantsFloor || wantsRoom) && !indoor) return
    deepLinkChecked.current = true

    const source = readParam('src')
    const visitor = readParam('visitor') === '1'
    const buildingParam = readParam('building')
    const floorParam = readParam('floor')
    const roomParam = readParam('room')
    const facilityParam = readParam('facility')

    const building = buildingParam
      ? (buildings.buildings.find((place) => place.id === buildingParam) ?? null)
      : null
    const facility = facilityParam
      ? (buildings.facilities.find((entry) => entry.id === facilityParam) ?? null)
      : null
    const floor =
      floorParam && indoor
        ? (indoor.floors.find((entry) => entry.id === floorParam) ?? null)
        : null
    const room =
      roomParam && indoor
        ? (indoor.floors
            .flatMap((entry) => entry.rooms)
            .find((entry) => entry.id === roomParam) ?? null)
        : null
    const roomFloor =
      room && indoor
        ? (indoor.floors.find((entry) => entry.rooms.some((item) => item.id === room.id)) ?? null)
        : null

    const problems: string[] = []
    if (buildingParam && !building) {
      problems.push(`Building “${buildingParam}” is not in the verified building list.`)
    }
    if (floorParam && !floor) {
      problems.push(`Floor “${floorParam}” is not in the approved floor directory.`)
    }
    if (roomParam && !room) {
      problems.push(`Room “${roomParam}” is not in the room directory.`)
    }
    if (facilityParam && !facility) {
      problems.push(`Facility “${facilityParam}” is not in the verified facility directory.`)
    }

    const url = new URL(window.location.href)
    let cleaned = false
    if (buildingParam && !building) {
      url.searchParams.delete('building')
      url.searchParams.delete('floor')
      url.searchParams.delete('room')
      cleaned = true
      setIndoorOpen(false)
      setSelectedRoomId(null)
    } else {
      if (floorParam && !floor) {
        url.searchParams.delete('floor')
        if (!room) url.searchParams.delete('room')
        cleaned = true
        setIndoorOpen(false)
      }
      if (roomParam && !room) {
        url.searchParams.delete('room')
        cleaned = true
      }
      if (facilityParam && !facility) {
        url.searchParams.delete('facility')
        setSelectedFacilityId(null)
        cleaned = true
      }
    }
    if (cleaned) window.history.replaceState(null, '', url)

    if (problems.length > 0) {
      setNotice({
        tone: 'warning',
        title: source === 'qr' ? 'QR destination not recognised' : 'This link could not be matched',
        body: `${problems.join(' ')} The map is shown without guessing the missing destination.`,
      })
      return
    }

    if (visitor) {
      setNotice({
        tone: 'info',
        title: 'Welcome to PVPPCOE & Visual Arts',
        body: 'Search for a department or room, or tap a building to explore its floor directory, departments and facilities. The outdoor map is stylised and not to scale.',
      })
      return
    }

    if (source === 'qr') {
      if (room) {
        setNotice({
          tone: 'info',
          title: `Scanned · Room ${room.number ?? room.name}`,
          body: `${room.name}${roomFloor ? `, ${roomFloor.label} floor` : ''}. ${
            room.hasPin
              ? 'The room pin is highlighted on the floor map.'
              : 'No verified pin exists for this room, so the directory record opens without a map marker.'
          }${room.confidence !== 'verified' ? ' The room label is marked for on-site verification.' : ''}`,
        })
      } else if (floor) {
        setNotice({
          tone: 'info',
          title: `Scanned · ${floor.label} floor`,
          body: `${floor.roomCount} rooms with ${floor.pinnedCount} mapped pins. Open the room directory to search this floor.`,
        })
      } else if (building) {
        setNotice({
          tone: 'info',
          title: `Scanned · ${building.shortName}`,
          body: `${building.name}. Open the building panel for its floor directory, departments and facilities.${
            building.confidence !== 'verified'
              ? ` This building is marked “${
                  building.confidence === 'partial' ? 'needs verification' : 'indicative'
                }” in the campus data — verify it on site.`
              : ''
          }`,
        })
      } else {
        setNotice({
          tone: 'warning',
          title: 'QR destination not recognised',
          body: 'This QR link does not match a building, floor or room in the verified campus data.',
        })
      }
    }
  }, [buildings, indoor])

  useEffect(() => {
    if (!indoor) return
    const roomFloor = selectedRoomId
      ? indoor.floors.find((floor) => floor.rooms.some((room) => room.id === selectedRoomId))
      : null
    const target =
      roomFloor ??
      indoor.floors.find((floor) => floor.id === indoorFloorId) ??
      indoor.floors[0]
    if (target && target.id !== indoorFloorId) setIndoorFloorId(target.id)
  }, [indoor, selectedRoomId, indoorFloorId])

  useEffect(() => {
    if (places.length === 0) return
    if (!places.some((place) => place.id === navStartId)) setNavStartId('main-gate')
  }, [places, navStartId])

  useEffect(() => {
    if (defaultPinAppliedRef.current || places.length === 0 || !navigation) return
    defaultPinAppliedRef.current = true
    if (userLocation) return
    const targetPlace =
      places.find((place) => place.id === navStartId) ??
      places.find((place) => place.id === 'main-gate') ??
      places[0]
    if (!targetPlace) return
    const nodeIds = navigation.placeNodes[targetPlace.id] ?? []
    const node = nodeIds.length > 0 ? navigation.nodes.find((entry) => entry.id === nodeIds[0]) : null
    setUserLocation({
      placeId: targetPlace.id,
      label: targetPlace.shortName,
      x: node?.x ?? targetPlace.map.labelX ?? 700,
      y: node?.y ?? targetPlace.map.labelY ?? 240,
      source: 'campus-spot',
    })
  }, [places, navigation, navStartId, userLocation])

  useEffect(() => {
    if (!pendingDestinationId) return
    const id = pendingDestinationId
    const match = searchIndex.find(
      (result) =>
        result.roomId === id ||
        result.id === id ||
        result.id === `facility:${id}` ||
        (result.kind === 'building' && result.buildingId === id),
    )
    if (match) {
      setNavDestination(match)
      setLeftMode('directions')
      setLeftOpen(true)
      setPendingDestinationId(null)
      return
    }
    if (searchIndex.length > 0 && indoor) {
      setPendingDestinationId(null)
      const url = new URL(window.location.href)
      url.searchParams.delete('to')
      window.history.replaceState(null, '', url)
      setNotice({
        tone: 'warning',
        title: 'Directions destination not recognised',
        body: `“${id}” does not match a building, room or facility in the approved campus data. The planner was left empty instead of guessing a destination.`,
      })
    }
  }, [pendingDestinationId, searchIndex, indoor])

  useEffect(() => {
    if (pendingDestinationId) return
    const url = new URL(window.location.href)
    if (leftMode === 'directions') {
      url.searchParams.set('mode', 'directions')
      url.searchParams.set('from', navStartId)
      if (navDestination) {
        url.searchParams.set('to', destinationToken(navDestination))
      } else {
        url.searchParams.delete('to')
      }
    } else {
      url.searchParams.delete('mode')
      url.searchParams.delete('from')
      url.searchParams.delete('to')
    }
    window.history.replaceState(null, '', url)
  }, [leftMode, navStartId, navDestination, pendingDestinationId])

  const initialCompact = useRef(isCompact)
  useEffect(() => {
    // Keep deep-link panel state on first mount; only react to real resizes.
    // Comparing against the initial value also survives StrictMode's double run.
    if (isCompact === initialCompact.current) return
    initialCompact.current = isCompact
    if (isCompact) {
      setLeftOpen(false)
      setRightOpen(false)
    } else {
      setLeftOpen(true)
      setRightOpen(false)
    }
  }, [isCompact])

  useEffect(() => {
    if (!buildings) return
    if (selectedId && !places.some((place) => place.id === selectedId)) {
      setSelectedId(null)
    }
  }, [buildings, places, selectedId])

  useEffect(() => {
    if (!buildings) return
    // A building deep link should open its details on compact screens, but a
    // directions deep link should leave the map visible beside the planner.
    if (selectedId && !readParam('mode') && !readParam('to')) {
      setRightOpen(false)
    }
    // Only for the initial load; later selections open details in handleSelect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildings])

  useEffect(() => {
    if (!selectedId) return
    const url = new URL(window.location.href)
    url.searchParams.set('building', selectedId)
    window.history.replaceState(null, '', url)
  }, [selectedId])

  useEffect(() => {
    if (!selectedFacility) return
    if (selectedId !== selectedFacility.buildingId) setSelectedId(selectedFacility.buildingId)
  }, [selectedFacility, selectedId])

  useEffect(() => {
    const url = new URL(window.location.href)
    if (selectedFacilityId) url.searchParams.set('facility', selectedFacilityId)
    else url.searchParams.delete('facility')
    window.history.replaceState(null, '', url)
  }, [selectedFacilityId])

  useEffect(() => {
    if (!indoorOpen || selectedId || !indoor) return
    setSelectedId(indoor.buildingId)
  }, [indoorOpen, selectedId, indoor])

  useEffect(() => {
    const url = new URL(window.location.href)
    if (indoorOpen) {
      url.searchParams.set('floor', indoorFloorId)
      if (selectedRoomId) url.searchParams.set('room', selectedRoomId)
      else url.searchParams.delete('room')
    } else {
      url.searchParams.delete('floor')
      url.searchParams.delete('room')
    }
    window.history.replaceState(null, '', url)
  }, [indoorOpen, indoorFloorId, selectedRoomId])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const handleSelect = useCallback(
    (id: string) => {
      if (!places.some((place) => place.id === id)) return
      setSelectedId(id)
      setSelectedFacilityId(null)
      setIndoorOpen(false)
      setSelectedRoomId(null)
      setRightOpen(false)
      if (isCompact) setLeftOpen(false)
      if (selectedId === id) setZoomNonce((value) => value + 1)
    },
    [isCompact, places, selectedId],
  )

  const handleOpenIndoor = useCallback(
    (floorId?: string) => {
      if (!indoor) return
      setIndoorOpen(true)
      if (floorId) setIndoorFloorId(floorId)
      setSelectedRoomId(null)
      setRightOpen(false)
      if (isCompact) setLeftOpen(false)
    },
    [indoor, isCompact],
  )

  const handleExitIndoor = useCallback(() => {
    setIndoorOpen(false)
    setSelectedRoomId(null)
    setRoomQuery('')
  }, [])

  const handleRoomSelect = useCallback(
    (room: IndoorRoom) => {
      if (!indoor) return
      const floor = indoor.floors.find((entry) => entry.rooms.some((item) => item.id === room.id))
      if (floor) setIndoorFloorId(floor.id)
      setSelectedRoomId(room.id)
      setIndoorOpen(true)
      setRightOpen(false)
      if (isCompact) setLeftOpen(false)
    },
    [indoor, isCompact],
  )

  const handleFloorChange = useCallback((floorId: string) => {
    setIndoorFloorId(floorId)
    setSelectedRoomId(null)
    setRightOpen(false)
  }, [])

  const handleDestinationChange = useCallback(
    (result: CampusSearchResult | null) => {
      setNavDestination(result)
      setLeftMode('directions')
      setLeftOpen(true)
      if (isCompact) setRightOpen(false)
      if (result) {
        setIndoorOpen(false)
        setSelectedRoomId(null)
        setRoomQuery('')
        setSelectedId(result.buildingId)
        setMapStyle('vector')
      }
    },
    [isCompact],
  )

  const handleStartChange = useCallback(
    (placeId: string) => {
      setNavStartId(placeId)
      const targetPlace = places.find((place) => place.id === placeId)
      if (!targetPlace) return
      const nodeIds = navigation?.placeNodes[targetPlace.id] ?? []
      const node = nodeIds.length > 0 ? navigation?.nodes.find((entry) => entry.id === nodeIds[0]) : null
      setUserLocation((prev) => ({
        placeId: targetPlace.id,
        label: targetPlace.shortName,
        x: node?.x ?? targetPlace.map.labelX ?? 700,
        y: node?.y ?? targetPlace.map.labelY ?? 240,
        source: prev?.source ?? 'campus-spot',
        coords: prev?.coords,
      }))
    },
    [places, navigation],
  )

  const handleInlineShareGps = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setLocationModalOpen(true)
      return
    }
    setGpsRequesting(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsRequesting(false)
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: Math.round(position.coords.accuracy),
        }
        const activeId = userLocation?.placeId ?? navStartId ?? 'main-gate'
        const targetPlace =
          places.find((place) => place.id === activeId) ??
          places.find((place) => place.id === 'main-gate') ??
          places[0]
        if (!targetPlace) return
        const nodeIds = navigation?.placeNodes[targetPlace.id] ?? []
        const node = nodeIds.length > 0 ? navigation?.nodes.find((entry) => entry.id === nodeIds[0]) : null
        setUserLocation({
          placeId: targetPlace.id,
          label: targetPlace.shortName,
          x: node?.x ?? targetPlace.map.labelX ?? 700,
          y: node?.y ?? targetPlace.map.labelY ?? 240,
          source: 'gps',
          coords,
        })
        setToast(
          `GPS active (±${coords.accuracy} m) · Pin at ${targetPlace.shortName}. Use Change spot to move it.`,
        )
      },
      () => {
        setGpsRequesting(false)
        setLocationModalOpen(true)
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
    )
  }, [places, navigation, userLocation, navStartId])

  const handleSwapRoute = useCallback(() => {
    if (!navDestination || !startResult) return
    if (navDestination.buildingId === navStartId) return
    const nextDestination = searchIndex.find(
      (result) => result.kind === 'building' && result.buildingId === navStartId,
    )
    if (!nextDestination) return
    setNavStartId(navDestination.buildingId)
    setNavDestination(nextDestination)
  }, [navDestination, navStartId, startResult, searchIndex])

  const handleClearRoute = useCallback(() => {
    setNavDestination(null)
    setMapStyle('aerial')
  }, [])

  const handleDirectionsToRoom = useCallback(
    (room: IndoorRoom) => {
      const result = searchIndex.find((entry) => entry.roomId === room.id)
      if (result) handleDestinationChange(result)
    },
    [searchIndex, handleDestinationChange],
  )

  const handleDirectionsToBuilding = useCallback(
    (buildingId: string) => {
      const result = searchIndex.find(
        (entry) => entry.kind === 'building' && entry.buildingId === buildingId,
      )
      if (result) handleDestinationChange(result)
    },
    [searchIndex, handleDestinationChange],
  )

  const handleDirectionsMode = useCallback(() => {
    if (leftOpen && leftMode === 'directions' && !indoorOpen) {
      setLeftOpen(false)
      return
    }
    setLeftMode('directions')
    setLeftOpen(true)
    if (indoorOpen) {
      setIndoorOpen(false)
      setSelectedRoomId(null)
    }
    if (isCompact) setRightOpen(false)
  }, [leftOpen, leftMode, indoorOpen, isCompact])

  const handleSearchMode = useCallback(() => {
    if (indoorOpen) {
      const next = !leftOpen
      setLeftOpen(next)
      if (next && isCompact) setRightOpen(false)
      return
    }
    if (leftOpen && leftMode === 'search') {
      setLeftOpen(false)
      return
    }
    setLeftMode('search')
    setLeftOpen(true)
    if (isCompact) setRightOpen(false)
  }, [indoorOpen, leftOpen, leftMode, isCompact])


  const handleZoom = useCallback(() => {
    if (!selectedId) return
    setRightOpen(true)
    setZoomNonce((value) => value + 1)
  }, [selectedId])

  const toggleRight = useCallback(() => {
    const next = !rightOpen
    setRightOpen(next)
    if (next && isCompact) setLeftOpen(false)
  }, [isCompact, rightOpen])

  const handleBack = useCallback(() => {
    setSelectedId(null)
    setSelectedFacilityId(null)
    const url = new URL(window.location.href)
    url.searchParams.delete('building')
    url.searchParams.delete('facility')
    window.history.replaceState(null, '', url)
  }, [])

  const handleFacility = useCallback(
    (facility: CampusFacility) => {
      const place = places.find((entry) => entry.id === facility.buildingId)
      if (!place) return
      setSelectedFacilityId(facility.id)
      setSelectedId(facility.buildingId)
      setIndoorOpen(false)
      setSelectedRoomId(null)
      setRightOpen(false)
      if (isCompact) setLeftOpen(false)
    },
    [places, isCompact],
  )

  const handleQuickLink = useCallback(
    (link: QuickLink) => {
      const place = places.find((entry) => entry.id === link.buildingId)
      if (!place) return
      if (link.facility && buildings) {
        const facility = buildings.facilities.find(
          (entry) =>
            entry.buildingId === link.buildingId &&
            entry.label.toLowerCase() === link.facility?.toLowerCase(),
        )
        if (facility) {
          handleFacility(facility)
          return
        }
      }
      handleSelect(link.buildingId)
      setToast(`${place.name} selected on the map.`)
    },
    [buildings, handleFacility, handleSelect, places],
  )

  const handleCategoryChange = useCallback(
    (value: string) => {
      setCategory(value)
      if (value === 'all') return
      if (selected && selected.category !== value) {
        setSelectedId(null)
        setSelectedFacilityId(null)
        const url = new URL(window.location.href)
        url.searchParams.delete('building')
        url.searchParams.delete('facility')
        window.history.replaceState(null, '', url)
      }
      if (selectedFacility) {
        const place = places.find((entry) => entry.id === selectedFacility.buildingId)
        if (place && place.category !== value) {
          setSelectedFacilityId(null)
          const url = new URL(window.location.href)
          url.searchParams.delete('facility')
          window.history.replaceState(null, '', url)
        }
      }
    },
    [selected, selectedFacility, places],
  )

  const handleShare = useCallback(async () => {
    if (!selectedId) return
    const url = new URL(window.location.href)
    url.searchParams.set('building', selectedId)
    try {
      await navigator.clipboard.writeText(url.toString())
      setToast('Location link copied to clipboard.')
    } catch {
      window.prompt('Copy this location link:', url.toString())
    }
  }, [selectedId])

  if (page === 'qr') {
    return (
      <QrRegistryPage
        registry={qrRegistry}
        loading={qrLoading}
        error={qrError}
        onRetry={qrRetry}
      />
    )
  }

  if (page === 'accessibility') {
    return <AccessibilityPage />
  }

  if (page === 'brand') {
    return <BrandPage />
  }

  if (page === 'presentation') {
    return (
      <PresentationPage
        campus={campus}
        indoor={indoor}
        navigation={navigation}
        registry={qrRegistry}
      />
    )
  }

  if (page === 'signage') {
    return (
      <SignagePage
        registry={qrRegistry}
        indoor={indoor}
        campus={campus}
        loading={qrLoading || loading}
        error={qrError ?? error}
        onRetry={() => {
          qrRetry()
          retry()
        }}
      />
    )
  }

  if (loading || !campus || !buildings) {
    if (error) {
      return (
        <div className="boot-screen">
          <div className="boot-card">
            <span className="boot-card__icon boot-card__icon--warn">
              <Icon name="warning" size={26} />
            </span>
            <h1>Campus data could not be loaded</h1>
            <p>{error}</p>
            <p className="muted">
              Make sure <code>public/data/campus.json</code> and <code>public/data/buildings.json</code> are
              present, then retry.
            </p>
            <button type="button" className="btn btn--primary" onClick={retry}>
              Retry
            </button>
          </div>
        </div>
      )
    }

    return (
      <div className="boot-screen">
        <div className="boot-card boot-card--loading">
          <div className="brand-mark brand-mark--large">
            <Icon name="pin" size={26} />
          </div>
          <p className="eyebrow">PVPPCOE &amp; Visual Arts</p>
          <h1>Loading the campus map…</h1>
          <span className="spinner" aria-hidden="true" />
        </div>
      </div>
    )
  }

  const bodyClasses = [
    'app-body',
    leftOpen ? '' : 'is-left-closed',
    rightOpen ? '' : 'is-right-closed',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark">
            <Icon name="pin" size={21} />
          </div>
          <div className="brand-copy">
            <span className="brand-kicker">PVPPCOE · Vasantdada Patil Pratishthan&apos;s</span>
            <h1>Campus Navigator</h1>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className={`header-btn${leftOpen && !indoorOpen && leftMode === 'directions' ? ' is-active' : ''}`}
            onClick={handleDirectionsMode}
            aria-pressed={leftOpen && !indoorOpen && leftMode === 'directions'}
            aria-label="Show directions"
            title="Directions"
          >
            <Icon name="compass" size={17} />
            <span>Directions</span>
          </button>
          <button
            type="button"
            className={`header-btn${leftOpen && (indoorOpen || leftMode === 'search') ? ' is-active' : ''}`}
            onClick={handleSearchMode}
            aria-pressed={leftOpen && (indoorOpen || leftMode === 'search')}
            aria-label={
              indoorOpen
                ? leftOpen
                  ? 'Hide room directory'
                  : 'Show room directory'
                : leftOpen && leftMode === 'search'
                  ? 'Hide search panel'
                  : 'Show smart search panel'
            }
            title={indoorOpen ? 'Room directory' : 'Smart search'}
          >
            <Icon name={indoorOpen ? 'layers' : 'search'} size={17} />
            <span>{indoorOpen ? 'Rooms' : 'Search'}</span>
          </button>
          <button
            type="button"
            className={`header-btn${rightOpen ? ' is-active' : ''}`}
            onClick={toggleRight}
            aria-pressed={rightOpen}
            aria-label={rightOpen ? 'Hide details panel' : 'Show details panel'}
            title={rightOpen ? 'Hide details panel' : 'Show details panel'}
          >
            <Icon name="building" size={17} />
            <span>{indoorOpen ? 'Room' : 'Buildings'}</span>
          </button>
          <a
            className="header-btn"
            href="?page=qr"
            aria-label="Open the QR registry"
            title="QR registry"
          >
            <Icon name="qr" size={17} />
            <span>QR codes</span>
          </a>
          <a
            className="header-btn header-btn--icon"
            href="?page=signage"
            aria-label="Open the physical signage family"
            title="Signage family"
          >
            <Icon name="print" size={17} />
          </a>
          <a
            className="header-btn header-btn--icon"
            href="?page=accessibility"
            aria-label="Open the proposed accessibility and safety signs"
            title="Accessibility & safety signs"
          >
            <Icon name="accessibility" size={18} />
          </a>
          <a
            className="header-btn header-btn--icon"
            href="?page=brand"
            aria-label="Open the brand identity kit"
            title="Brand identity kit"
          >
            <Icon name="sparkle" size={18} />
          </a>
          <a
            className="header-btn header-btn--icon"
            href="?page=presentation"
            aria-label="Open the final design presentation"
            title="Design presentation"
          >
            <Icon name="book" size={18} />
          </a>
          <button
            type="button"
            className="header-btn header-btn--icon"
            onClick={() => setDataOpen(true)}
            aria-label="Open map data and sources"
            title="Map data & sources"
          >
            <Icon name="info" size={18} />
          </button>
        </div>
      </header>

      {notice && (
        <div
          className={`qr-notice${notice.tone === 'warning' ? ' qr-notice--warning' : ''}`}
          role={notice.tone === 'warning' ? 'alert' : 'status'}
        >
          <span className="qr-notice__icon">
            <Icon name={notice.tone === 'warning' ? 'warning' : 'qr'} size={18} />
          </span>
          <div className="qr-notice__body">
            <strong>{notice.title}</strong>
            <p>{notice.body}</p>
          </div>
          <button
            type="button"
            className="qr-notice__close"
            onClick={() => setNotice(null)}
            aria-label="Dismiss message"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      <div className={bodyClasses}>
        {indoorOpen && indoor && activeFloor ? (
          <>
            {leftOpen && (
              <IndoorDirectory
                indoor={indoor}
                floor={activeFloor}
                qrRecord={floorQrRecord}
                query={roomQuery}
                onQueryChange={setRoomQuery}
                onFloorChange={handleFloorChange}
                selectedRoomId={selectedRoomId}
                onSelectRoom={handleRoomSelect}
                onClose={() => setLeftOpen(false)}
                onOpenData={() => setDataOpen(true)}
              />
            )}

            <main className="map-stage map-stage--indoor">
              <div className="map-title-chip">
                <span className="map-title-chip__dot" aria-hidden="true" />
                <span>
                  <strong>Indoor floor map — {activeFloor.label} floor</strong>
                  <small>Room identification only · corridor navigation unavailable</small>
                </span>
              </div>

              <IndoorMap
                floor={activeFloor}
                floors={indoor.floors}
                selectedRoomId={selectedRoomId}
                onSelectRoom={handleRoomSelect}
                onFloorChange={handleFloorChange}
                onExit={handleExitIndoor}
              />

              <div className="map-attribution">
                Floor plan cropped from the AICTE architect plan · geometry not redrawn
              </div>
            </main>

            {rightOpen && (
                <RoomPanel
                indoor={indoor}
                floor={activeFloor}
                selectedRoom={selectedRoom}
                roomQrRecord={roomQrRecord}
                onSelectRoom={handleRoomSelect}
                onClearRoom={() => {
                  setSelectedRoomId(null)
                  setRightOpen(false)
                }}
                onClose={() => setRightOpen(false)}
                onDirections={handleDirectionsToRoom}
              />
            )}
          </>
        ) : (
          <>
            {leftOpen &&
              (leftMode === 'directions' ? (
                <DirectionsPanel
                  places={places}
                  categories={buildings.categories}
                  facilities={buildings.facilities}
                  indoor={indoor}
                  navigation={navigation}
                  navigationError={navigationError}
                  start={startResult}
                  destination={navDestination}
                  routeState={routeState}
                  userLocation={userLocation}
                  onRequestLocation={() => setLocationModalOpen(true)}
                  onStartChange={handleStartChange}
                  onDestinationChange={handleDestinationChange}
                  onSwap={handleSwapRoute}
                  onClear={handleClearRoute}
                  mode={leftMode}
                  onModeChange={setLeftMode}
                  onClose={() => setLeftOpen(false)}
                />
              ) : (
                <SearchPanel
                  campus={campus}
                  places={places}
                  categories={buildings.categories}
                  facilities={buildings.facilities}
                  quickLinks={buildings.quickLinks}
                  indoor={indoor}
                  query={query}
                  onQueryChange={setQuery}
                  category={category}
                  onCategoryChange={handleCategoryChange}
                  onSelect={handleSelect}
                  onQuickLink={handleQuickLink}
                  onFacility={handleFacility}
                  onSelectRoom={handleRoomSelect}
                  mode={leftMode}
                  onModeChange={setLeftMode}
                  onOpenData={() => setDataOpen(true)}
                  onClose={() => setLeftOpen(false)}
                />
              ))}

            <main className="map-stage">
              {effectiveMapStyle === 'vector' && (
                <div className="map-title-chip map-title-chip--hero">
                  <span className="map-title-chip__dot" aria-hidden="true" />
                  <span>
                    <strong>Vasantdada Patil Pratishthan&apos;s College of Engineering</strong>
                    <small>Campus Map · Chunabhatti, Mumbai</small>
                  </span>
                </div>
              )}

              {locationBannerOpen && (
                <div className="map-location-banner" role="region" aria-label="Your location pin">
                  <span className="map-location-banner__dot" aria-hidden="true" />
                  <span className="map-location-banner__text">
                    <strong>{userLocation?.label ?? 'Main Gate'}</strong>
                    <small>
                      {userLocation?.source === 'gps' && userLocation.coords
                        ? `GPS ±${userLocation.coords.accuracy} m`
                        : 'Your red pin'}
                    </small>
                  </span>
                  <button
                    type="button"
                    className="map-location-banner__btn map-location-banner__btn--primary"
                    onClick={handleInlineShareGps}
                    disabled={gpsRequesting}
                  >
                    <Icon name="locate" size={13} />
                    <span>{gpsRequesting ? 'Locating…' : 'Share GPS'}</span>
                  </button>
                  <button
                    type="button"
                    className="map-location-banner__btn"
                    onClick={() => setLocationModalOpen(true)}
                  >
                    Change spot
                  </button>
                  <button
                    type="button"
                    className="map-location-banner__close"
                    onClick={() => setLocationBannerOpen(false)}
                    aria-label="Hide location bar"
                  >
                    <Icon name="close" size={13} />
                  </button>
                </div>
              )}

              <CampusMap
                places={places}
                facilities={buildings.facilities}
                category={category}
                mapStyle={effectiveMapStyle}
                selectedId={selectedId}
                selectedFacilityId={selectedFacilityId}
                onSelect={handleSelect}
                onFacilitySelect={(facilityId) => {
                  const facility = buildings.facilities.find((entry) => entry.id === facilityId)
                  if (facility) handleFacility(facility)
                }}
                zoomNonce={zoomNonce}
                route={routeState?.ok ? routeState.route : null}
                routeIndoorHint={
                  routeState?.ok &&
                  navDestination &&
                  indoor &&
                  navDestination.buildingId === indoor.buildingId &&
                  navDestination.kind !== 'building'
                    ? `Enter here → ${navDestination.title}${
                        navDestination.floorLabel ? ` (${navDestination.floorLabel} floor)` : ''
                      }`
                    : null
                }
                onOpenRouteIndoor={
                  navDestination && indoor && navDestination.buildingId === indoor.buildingId
                    ? () => {
                        if (navDestination.roomId) {
                          const room = indoor.floors
                            .flatMap((floor) => floor.rooms)
                            .find((entry) => entry.id === navDestination.roomId)
                          if (room) {
                            handleRoomSelect(room)
                            return
                          }
                        }
                        if (navDestination.kind === 'facility') {
                          const facilityId = navDestination.id.replace(/^facility:/, '')
                          const facility = buildings.facilities.find((entry) => entry.id === facilityId)
                          const targetRoomId = facility?.roomIds[0]
                          if (targetRoomId) {
                            const room = indoor.floors
                              .flatMap((floor) => floor.rooms)
                              .find((entry) => entry.id === targetRoomId)
                            if (room) {
                              handleRoomSelect(room)
                              return
                            }
                          }
                          if (facility?.floorIds[0]) {
                            handleOpenIndoor(facility.floorIds[0])
                            return
                          }
                        }
                        handleOpenIndoor(navDestination.floorId)
                      }
                    : undefined
                }
                userLocation={userLocation}
                onRequestLocation={() => setLocationModalOpen(true)}
              />

              {effectiveMapStyle === 'vector' && <Legend />}

              <div className="map-style-toggle" role="group" aria-label="Map view style">
                <button
                  type="button"
                  className={`map-style-toggle__btn${effectiveMapStyle === 'aerial' ? ' is-active' : ''}`}
                  onClick={() => {
                    if (navDestination) setNavDestination(null)
                    if (selectedFacilityId) setSelectedFacilityId(null)
                    if (category !== 'all') handleCategoryChange('all')
                    setMapStyle('aerial')
                  }}
                >
                  Aerial 3D
                </button>
                <button
                  type="button"
                  className={`map-style-toggle__btn${effectiveMapStyle === 'vector' ? ' is-active' : ''}`}
                  onClick={() => setMapStyle('vector')}
                >
                  2D Route Map
                </button>
              </div>

              <div className="map-attribution">
                {effectiveMapStyle === 'aerial'
                  ? 'Conceptual 3D aerial view · Switch to 2D Route Map for verified paths'
                  : 'Traced from supplied satellite image · Not to scale'}
              </div>
            </main>

            {rightOpen &&
              (selectedFacility && facilityPlace ? (
                <FacilityPanel
                  facility={selectedFacility}
                  place={facilityPlace}
                  indoor={indoor}
                  onOpenBuilding={handleSelect}
                  onDirections={handleDirectionsToBuilding}
                  onOpenRoom={handleRoomSelect}
                  onOpenIndoor={handleOpenIndoor}
                  onBack={handleBack}
                  onClose={() => setRightOpen(false)}
                  onOpenData={() => setDataOpen(true)}
                />
              ) : (
                <BuildingPanel
                  places={places}
                  categories={buildings.categories}
                  facilities={buildings.facilities}
                  category={category}
                  selected={selected}
                  indoor={indoor}
                  qrRecord={buildingQrRecord}
                  onSelect={handleSelect}
                  onFacility={handleFacility}
                  onCategoryChange={handleCategoryChange}
                  onClose={() => setRightOpen(false)}
                  onBack={handleBack}
                  onZoom={handleZoom}
                  onShare={handleShare}
                  onOpenData={() => setDataOpen(true)}
                  onOpenIndoor={handleOpenIndoor}
                  onDirections={handleDirectionsToBuilding}
                />
              ))}
          </>
        )}
      </div>

      {toast && (
        <div className="toast" role="status">
          <Icon name="check" size={16} />
          <span>{toast}</span>
          <button type="button" className="toast__close" onClick={() => setToast(null)} aria-label="Dismiss message">
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      <DataModal
        open={dataOpen}
        campus={campus}
        indoor={indoor}
        navigation={navigation}
        qrRegistry={qrRegistry}
        onClose={() => setDataOpen(false)}
      />

      <LocationPromptModal
        open={locationModalOpen}
        places={places}
        navigation={navigation}
        currentLocation={userLocation}
        onSelectLocation={(location) => {
          setUserLocation(location)
          setNavStartId(location.placeId)
          setToast(`Location pin placed at ${location.label}.`)
        }}
        onClearLocation={() => {
          setUserLocation(null)
          setToast('Location pin cleared.')
        }}
        onClose={() => setLocationModalOpen(false)}
      />
    </div>
  )
}
