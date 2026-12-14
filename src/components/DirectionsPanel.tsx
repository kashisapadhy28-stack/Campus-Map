import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import type {
  CampusFacility,
  CampusPlace,
  CampusSearchResult,
  Category,
  IndoorData,
  IndoorRoom,
  NavigationData,
  RouteState,
  UserLocation,
} from '../types'
import { buildSearchIndex, searchCampus } from '../lib/search'
import { ExploreTabs, type ExploreMode } from './ExploreTabs'
import { Icon } from './Icon'

export type NavScope = 'outdoor' | 'indoor'

interface DirectionsPanelProps {
  places: CampusPlace[]
  categories: Category[]
  facilities: CampusFacility[]
  indoor: IndoorData | null
  navigation: NavigationData | null
  navigationError: string | null
  start: CampusSearchResult | null
  destination: CampusSearchResult | null
  routeState: RouteState | null
  userLocation?: UserLocation | null
  onRequestLocation?: () => void
  onStartChange: (placeId: string) => void
  onDestinationChange: (result: CampusSearchResult | null) => void
  onSwap: () => void
  onClear: () => void
  onOpenIndoor: (floorId?: string) => void
  onSelectRoom: (room: IndoorRoom) => void
  mode: ExploreMode
  onModeChange: (mode: ExploreMode) => void
  onClose: () => void
}

export function DirectionsPanel({
  places,
  categories,
  facilities,
  indoor,
  navigation,
  navigationError,
  start,
  destination,
  routeState,
  userLocation,
  onRequestLocation,
  onStartChange,
  onDestinationChange,
  onSwap,
  onClear,
  onOpenIndoor,
  onSelectRoom,
  mode,
  onModeChange,
  onClose,
}: DirectionsPanelProps) {
  const [scopeOverride, setScopeOverride] = useState<NavScope | null>(null)
  const navScope: NavScope =
    scopeOverride ??
    (destination ? (destination.kind === 'building' ? 'outdoor' : 'indoor') : 'outdoor')

  const index = useMemo(
    () => buildSearchIndex(places, facilities, indoor, categories),
    [places, facilities, indoor, categories],
  )
  const startOptions = useMemo(() => index.filter((result) => result.kind === 'building'), [index])
  const destinationOptions = useMemo(
    () =>
      navScope === 'outdoor'
        ? index.filter((result) => result.kind === 'building')
        : index.filter((result) => result.kind !== 'building'),
    [index, navScope],
  )

  const destinationRoom = useMemo(() => {
    if (!indoor || !destination?.roomId) return null
    for (const floor of indoor.floors) {
      const room = floor.rooms.find((entry) => entry.id === destination.roomId)
      if (room) return room
    }
    return null
  }, [indoor, destination])

  const destinationFacilityRooms = useMemo(() => {
    if (!indoor || !destination || destination.kind !== 'facility') return []
    const facilityId = destination.id.replace(/^facility:/, '')
    const facility = facilities.find((entry) => entry.id === facilityId)
    if (!facility) return []
    return facility.roomIds
      .map((roomId) => {
        for (const floor of indoor.floors) {
          const room = floor.rooms.find((entry) => entry.id === roomId)
          if (room) return { room, floorLabel: floor.label, floorId: floor.id }
        }
        return null
      })
      .filter((entry): entry is { room: IndoorRoom; floorLabel: string; floorId: string } => Boolean(entry))
  }, [indoor, destination, facilities])

  const canSwap = Boolean(
    destination && start && destination.buildingId !== start.buildingId,
  )

  return (
    <aside className="panel panel--left directions-panel" aria-label="Campus directions">
      <div className="panel__top">
        <div>
          <p className="eyebrow">Outdoor + indoor</p>
          <h2 className="panel__title">Route &amp; Navigate</h2>
        </div>
        <button type="button" className="icon-btn panel__close" onClick={onClose} aria-label="Close directions panel">
          <Icon name="close" size={18} />
        </button>
      </div>

      <ExploreTabs mode={mode} onModeChange={onModeChange} />

      <div className="nav-scope-switch" role="group" aria-label="Navigation mode: Outdoor or Indoor">
        <button
          type="button"
          className={`nav-scope-btn${navScope === 'outdoor' ? ' is-active' : ''}`}
          aria-pressed={navScope === 'outdoor'}
          onClick={() => setScopeOverride('outdoor')}
        >
          <Icon name="compass" size={14} />
          <span>Outdoor</span>
          <small>Campus places</small>
        </button>
        <button
          type="button"
          className={`nav-scope-btn${navScope === 'indoor' ? ' is-active' : ''}`}
          aria-pressed={navScope === 'indoor'}
          onClick={() => setScopeOverride('indoor')}
        >
          <Icon name="layers" size={14} />
          <span>Indoor</span>
          <small>Library &amp; rooms</small>
        </button>
      </div>

      <div className="route-fields">
        <EndpointPicker
          label="Source"
          icon="locate"
          selected={start}
          options={startOptions}
          placeholder="Choose where you are starting from"
          onSelect={(result) => onStartChange(result.buildingId)}
          extraAction={
            onRequestLocation ? (
              <button type="button" className="endpoint-picker__clear" onClick={onRequestLocation}>
                {userLocation ? `Pin: ${userLocation.label}` : 'Share my location'}
              </button>
            ) : undefined
          }
        />
        <button
          type="button"
          className="route-swap"
          onClick={onSwap}
          disabled={!canSwap}
          title={
            canSwap
              ? 'Swap source and destination (the destination building becomes the source)'
              : 'Choose two different places before swapping'
          }
          aria-label="Swap source and destination"
        >
          <Icon name="reset" size={16} />
        </button>
        <EndpointPicker
          label="Destination"
          icon="pin"
          selected={destination}
          options={destinationOptions}
          placeholder={
            navScope === 'outdoor'
              ? 'Search outdoor destination (e.g. Turf, Sports, Gate)'
              : 'Search indoor room or facility (e.g. Library, 216)'
          }
          onSelect={(result) => {
            setScopeOverride(null)
            onDestinationChange(result)
          }}
          onClear={() => onDestinationChange(null)}
        />
      </div>

      {destination && (
        <button type="button" className="text-btn route-clear" onClick={onClear}>
          Clear route
        </button>
      )}

      {!navigation && destination ? (
        <div className="route-empty">
          <Icon name={navigationError ? 'warning' : 'compass'} size={22} />
          <p>{navigationError ? 'Routing data could not be loaded.' : 'Loading routing data…'}</p>
          {navigationError && <small>{navigationError}</small>}
        </div>
      ) : destination && routeState && !routeState.ok ? (
        <section className="panel-section" aria-live="polite">
          <div className="route-failure" role="status">
            <span className="route-failure__icon">
              <Icon name="warning" size={19} />
            </span>
            <div>
              <h3>{routeState.failure.reason}</h3>
              <p>{routeState.failure.detail}</p>
            </div>
          </div>
        </section>
      ) : destination && routeState?.ok ? (
        <section className="panel-section" aria-live="polite">
          <RouteSummary
            routeState={routeState}
            start={start}
            destination={destination}
          />

          <DestinationCard
            destination={destination}
            room={destinationRoom}
            facilityRooms={destinationFacilityRooms}
            indoor={indoor}
            onOpenIndoor={onOpenIndoor}
            onSelectRoom={onSelectRoom}
          />

          <div className="route-block">
            <div className="section-heading section-heading--tight">
              <h3>Route steps</h3>
              <span className="section-note">Not to scale</span>
            </div>
            <ol className="route-steps">
              {routeState.route.steps.map((step) => (
                <li key={step.id} className={`route-step route-step--${step.kind}`}>
                  <span className="route-step__icon">
                    <Icon
                      name={
                        step.kind === 'start'
                          ? 'locate'
                          : step.kind === 'arrive'
                            ? 'pin'
                            : step.kind === 'indoor'
                              ? 'warning'
                              : 'compass'
                      }
                      size={14}
                    />
                  </span>
                  <span className="route-step__body">
                    <span>{step.text}</span>
                    {step.detail && <small>{step.detail}</small>}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}
    </aside>
  )
}

function EndpointPicker({
  label,
  icon,
  selected,
  options,
  placeholder,
  onSelect,
  onClear,
  extraAction,
}: {
  label: string
  icon: 'locate' | 'pin'
  selected: CampusSearchResult | null
  options: CampusSearchResult[]
  placeholder: string
  onSelect: (result: CampusSearchResult) => void
  onClear?: () => void
  extraAction?: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const blurTimer = useRef(0)
  const listId = useId()

  const suggestions = useMemo(() => {
    const trimmed = query.trim()
    if (!trimmed) return options.slice(0, 8)
    return searchCampus(options, trimmed, 8)
  }, [options, query])

  const choose = (result: CampusSearchResult) => {
    onSelect(result)
    setOpen(false)
    setQuery('')
    setActiveIndex(0)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!open) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((value) => Math.min(value + 1, Math.max(suggestions.length - 1, 0)))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((value) => Math.max(value - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const pick = suggestions[activeIndex]
      if (pick) choose(pick)
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="endpoint-picker">
      <div className="endpoint-picker__head">
        <span className="endpoint-picker__label">
          <Icon name={icon} size={13} />
          {label}
        </span>
        {extraAction}
        {selected && onClear && (
          <button
            type="button"
            className="endpoint-picker__clear"
            onClick={() => {
              onClear()
              setQuery('')
            }}
          >
            Clear
          </button>
        )}
      </div>
      <div className="endpoint-picker__field">
        <input
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-label={label === 'Source' || label === 'From' ? 'Source starting point' : 'Destination'}
          placeholder={placeholder}
          value={open ? query : selected?.title ?? ''}
          onFocus={() => {
            window.clearTimeout(blurTimer.current)
            setOpen(true)
            setQuery('')
            setActiveIndex(0)
          }}
          onBlur={() => {
            blurTimer.current = window.setTimeout(() => setOpen(false), 140)
          }}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
            setActiveIndex(0)
          }}
          onKeyDown={handleKeyDown}
        />
        {selected && !open && <span className="endpoint-picker__value">{selected.subtitle}</span>}
      </div>

      {open && (
        <div className="endpoint-suggestions" id={listId} role="listbox" aria-label={`${label} suggestions`}>
          {suggestions.length === 0 ? (
            <p className="endpoint-suggestions__empty">No matching places or rooms.</p>
          ) : (
            suggestions.map((result, index) => (
              <button
                key={result.id}
                type="button"
                role="option"
                aria-selected={index === activeIndex}
                className={`endpoint-option${index === activeIndex ? ' is-active' : ''}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(result)}
              >
                <span className="endpoint-option__badge" style={{ background: result.color }}>
                  {result.badge}
                </span>
                <span className="endpoint-option__body">
                  <strong>{result.title}</strong>
                  <small>{result.subtitle}</small>
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}

function RouteSummary({
  routeState,
  start,
  destination,
}: {
  routeState: Extract<RouteState, { ok: true }>
  start: CampusSearchResult | null
  destination: CampusSearchResult
}) {
  const route = routeState.route
  return (
    <>
      <div className={`route-summary${route.verified ? ' is-verified' : ' is-partial'}`}>
        <div className="route-summary__head">
          <span className={`confidence confidence--${route.verified ? 'verified' : 'partial'}`}>
            <span className="confidence__dot" aria-hidden="true" />
            {route.sameBuilding
              ? 'No outdoor route needed'
              : route.verified
                ? 'Verified walkable route'
                : 'Partly unverified route'}
          </span>
          <span className="route-summary__count">
            {route.sameBuilding
              ? 'Destination is indoors'
              : `${route.edges.length} ${route.edges.length === 1 ? 'segment' : 'segments'}`}
          </span>
        </div>
        <h3>
          {start?.title ?? route.startNode.label} <span aria-hidden="true">→</span> {destination.title}
        </h3>
        {route.sameBuilding ? (
          <p>
            You are already at <strong>{destination.buildingShortName}</strong>.
            {destination.floorLabel ? ` ${destination.floorLabel} floor destination.` : ''}
          </p>
        ) : (
          <p>
            Outdoor route ends at the <strong>{route.endNode.label.toLowerCase()}</strong>.
            {destination.floorLabel ? ` ${destination.floorLabel} floor destination.` : ''}
          </p>
        )}
        <p className="fine-print">
          Walking distance and time are not calculated because the outdoor map is not to scale.
        </p>
        {route.verified && (
          <p className="fine-print">
            Every segment is marked verified in the approved navigation data. Entrance doors, gates and step-free
            access still need an on-site check.
          </p>
        )}
      </div>

      {route.indicativeEdges.length > 0 && (
        <div className="route-warning">
          <Icon name="warning" size={17} />
          <div>
            <strong>Includes unverified campus-road segments</strong>
            <p>
              The internal loop road or west-parking link is shown indicatively — verify the footway on site.
            </p>
          </div>
        </div>
      )}
    </>
  )
}

function DestinationCard({
  destination,
  room,
  facilityRooms,
  indoor,
  onOpenIndoor,
  onSelectRoom,
}: {
  destination: CampusSearchResult
  room: IndoorRoom | null
  facilityRooms: Array<{ room: IndoorRoom; floorLabel: string; floorId: string }>
  indoor: IndoorData | null
  onOpenIndoor: (floorId?: string) => void
  onSelectRoom: (room: IndoorRoom) => void
}) {
  const hasIndoor = indoor?.buildingId === destination.buildingId
  const primaryFacilityRoom = facilityRooms[0] ?? null
  return (
    <div className="route-destination">
      <div className="route-destination__badge" style={{ background: destination.color }}>
        {destination.badge}
      </div>
      <div className="route-destination__body">
        <span className="route-destination__kind">
          {destination.kind === 'room'
            ? 'Room destination'
            : destination.kind === 'facility'
              ? 'Facility destination'
              : destination.kind === 'department'
                ? 'Department destination'
                : 'Building destination'}
        </span>
        <strong>{destination.title}</strong>
        <small>{destination.subtitle}</small>
        <p className="route-destination__status">
          {destination.confidence && destination.confidence !== 'verified'
            ? 'This destination is marked for on-site verification.'
            : destination.kind === 'facility' || destination.kind === 'department'
              ? 'Indoor corridor routing unavailable — follow lobby boards or open the floor map below.'
              : 'Outdoor position recorded. The entrance and step-free access still need an on-site check.'}
        </p>
        <div className="route-destination__actions">
          {room && (
            <button type="button" className="btn btn--primary btn--small" onClick={() => onSelectRoom(room)}>
              <Icon name="pin" size={14} />
              Open room on floor map
            </button>
          )}
          {!room && primaryFacilityRoom && (
            <button
              type="button"
              className="btn btn--primary btn--small"
              onClick={() => onSelectRoom(primaryFacilityRoom.room)}
            >
              <Icon name="pin" size={14} />
              Open {primaryFacilityRoom.floorLabel} floor ({primaryFacilityRoom.room.number ?? primaryFacilityRoom.room.name})
            </button>
          )}
          {hasIndoor && (
            <button
              type="button"
              className="btn btn--ghost btn--small"
              onClick={() => onOpenIndoor(destination.floorId ?? primaryFacilityRoom?.floorId)}
            >
              <Icon name="layers" size={14} />
              Open indoor maps
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
