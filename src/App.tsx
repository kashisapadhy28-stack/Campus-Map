import { useCallback, useEffect, useMemo, useState } from 'react'
import './styles/app.css'
import { BuildingPanel } from './components/BuildingPanel'
import { CampusMap } from './components/CampusMap'
import { DataModal } from './components/DataModal'
import { DirectionsPanel } from './components/DirectionsPanel'
import { Icon } from './components/Icon'
import { IndoorDirectory } from './components/IndoorDirectory'
import { IndoorMap } from './components/IndoorMap'
import { Legend } from './components/Legend'
import { RoomPanel } from './components/RoomPanel'
import { SearchPanel } from './components/SearchPanel'
import type { ExploreMode } from './components/ExploreTabs'
import { useCampusData } from './hooks/useCampusData'
import { useIndoorData } from './hooks/useIndoorData'
import { useNavigationData } from './hooks/useNavigationData'
import { planRoute } from './lib/routing'
import { buildSearchIndex } from './lib/search'
import type { CampusFacility, CampusSearchResult, IndoorRoom, QuickLink } from './types'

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

export default function App() {
  const { campus, buildings, loading, error, retry } = useCampusData()
  const { indoor } = useIndoorData()
  const { navigation, error: navigationError } = useNavigationData()
  const isCompact = useMediaQuery('(max-width: 1120px)')
  const [selectedId, setSelectedId] = useState<string | null>(readBuildingFromUrl)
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
  const [leftMode, setLeftMode] = useState<ExploreMode>(() =>
    readParam('mode') === 'directions' || readParam('to') ? 'directions' : 'search',
  )
  const [navStartId, setNavStartId] = useState(() => readParam('from') ?? 'main-gate')
  const [pendingDestinationId, setPendingDestinationId] = useState<string | null>(() => readParam('to'))
  const [navDestination, setNavDestination] = useState<CampusSearchResult | null>(null)
  const [includeIndicative, setIncludeIndicative] = useState(false)

  const places = useMemo(() => buildings?.buildings ?? [], [buildings])
  const selected = useMemo(
    () => places.find((place) => place.id === selectedId) ?? null,
    [places, selectedId],
  )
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
    if (!pendingDestinationId) return
    const match = searchIndex.find(
      (result) =>
        result.roomId === pendingDestinationId ||
        (result.kind === 'building' && result.buildingId === pendingDestinationId),
    )
    if (match) {
      setNavDestination(match)
      setLeftMode('directions')
      setLeftOpen(true)
      setPendingDestinationId(null)
      return
    }
    if (indoor) setPendingDestinationId(null)
  }, [pendingDestinationId, searchIndex, indoor])

  useEffect(() => {
    if (pendingDestinationId) return
    const url = new URL(window.location.href)
    if (leftMode === 'directions') {
      url.searchParams.set('mode', 'directions')
      url.searchParams.set('from', navStartId)
      if (navDestination) {
        url.searchParams.set('to', navDestination.roomId ?? navDestination.buildingId)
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

  useEffect(() => {
    if (isCompact) {
      setLeftOpen(false)
      setRightOpen(false)
    } else {
      setLeftOpen(true)
      setRightOpen(true)
    }
  }, [isCompact])

  useEffect(() => {
    if (!buildings) return
    if (selectedId && !places.some((place) => place.id === selectedId)) {
      setSelectedId(null)
    } else if (selectedId) {
      setRightOpen(true)
    }
  }, [buildings, places, selectedId])

  useEffect(() => {
    if (!selectedId) return
    const url = new URL(window.location.href)
    url.searchParams.set('building', selectedId)
    window.history.replaceState(null, '', url)
  }, [selectedId])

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
      setIndoorOpen(false)
      setSelectedRoomId(null)
      setRightOpen(true)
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
      setRightOpen(true)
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
      setRightOpen(true)
      if (isCompact) setLeftOpen(false)
    },
    [indoor, isCompact],
  )

  const handleFloorChange = useCallback((floorId: string) => {
    setIndoorFloorId(floorId)
    setSelectedRoomId(null)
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
      }
    },
    [isCompact],
  )

  const handleStartChange = useCallback((placeId: string) => {
    setNavStartId(placeId)
  }, [])

  const handleSwapRoute = useCallback(() => {
    if (!navDestination || navDestination.kind !== 'building') return
    const nextDestination = searchIndex.find(
      (result) => result.kind === 'building' && result.buildingId === navStartId,
    )
    if (!nextDestination) return
    setNavStartId(navDestination.buildingId)
    setNavDestination(nextDestination)
  }, [navDestination, navStartId, searchIndex])

  const handleClearRoute = useCallback(() => {
    setNavDestination(null)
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
    const url = new URL(window.location.href)
    url.searchParams.delete('building')
    window.history.replaceState(null, '', url)
  }, [])

  const handleQuickLink = useCallback(
    (link: QuickLink) => {
      const place = places.find((entry) => entry.id === link.buildingId)
      if (!place) return
      handleSelect(link.buildingId)
      if (link.facility) {
        setToast(`${link.facility} is inside ${place.shortName}. Open the building panel to use its indoor floor maps.`)
      } else {
        setToast(`${place.name} selected on the map.`)
      }
    },
    [handleSelect, places],
  )

  const handleFacility = useCallback(
    (facility: CampusFacility) => {
      const place = places.find((entry) => entry.id === facility.buildingId)
      if (!place) return
      handleSelect(facility.buildingId)
      setToast(facility.note)
    },
    [handleSelect, places],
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
          <span className={`phase-badge${indoorOpen ? ' phase-badge--indoor' : ''}`}>
            <span className="phase-badge__dot" aria-hidden="true" />
            {indoorOpen
              ? 'Phase 3 · Indoor map'
              : leftMode === 'directions'
                ? 'Phase 3 · Directions'
                : 'Phase 3 · Smart search'}
          </span>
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

      <div className={bodyClasses}>
        {indoorOpen && indoor && activeFloor ? (
          <>
            {leftOpen && (
              <IndoorDirectory
                indoor={indoor}
                floor={activeFloor}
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
                  <strong>Indoor floor map · {activeFloor.label} floor</strong>
                  <small>Main Academic Block · AICTE plan</small>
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
                onSelectRoom={handleRoomSelect}
                onClearRoom={() => setSelectedRoomId(null)}
                onFloorChange={handleFloorChange}
                onClose={() => setRightOpen(false)}
                onExit={handleExitIndoor}
                onOpenData={() => setDataOpen(true)}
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
                  includeIndicative={includeIndicative}
                  onStartChange={handleStartChange}
                  onDestinationChange={handleDestinationChange}
                  onIncludeIndicativeChange={setIncludeIndicative}
                  onSwap={handleSwapRoute}
                  onClear={handleClearRoute}
                  onOpenIndoor={handleOpenIndoor}
                  onSelectRoom={handleRoomSelect}
                  onOpenData={() => setDataOpen(true)}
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
                  onCategoryChange={setCategory}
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
              <div className="map-title-chip">
                <span className="map-title-chip__dot" aria-hidden="true" />
                <span>
                  <strong>Outdoor campus map</strong>
                  <small>Chunabhatti · Mumbai</small>
                </span>
              </div>

              <CampusMap
                places={places}
                selectedId={selectedId}
                onSelect={handleSelect}
                zoomNonce={zoomNonce}
                route={routeState?.ok ? routeState.route : null}
              />

              <Legend />

              <div className="map-attribution">
                Traced from supplied satellite image · Not to scale
              </div>
            </main>

            {rightOpen && (
              <BuildingPanel
                places={places}
                categories={buildings.categories}
                selected={selected}
                indoor={indoor}
                onSelect={handleSelect}
                onClose={() => setRightOpen(false)}
                onBack={handleBack}
                onZoom={handleZoom}
                onShare={handleShare}
                onOpenData={() => setDataOpen(true)}
                onOpenIndoor={handleOpenIndoor}
                onDirections={handleDirectionsToBuilding}
              />
            )}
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
        onClose={() => setDataOpen(false)}
      />
    </div>
  )
}
