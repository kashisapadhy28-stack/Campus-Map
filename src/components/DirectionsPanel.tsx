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
} from '../types'
import { buildSearchIndex, searchCampus } from '../lib/search'
import { ExploreTabs, type ExploreMode } from './ExploreTabs'
import { Icon } from './Icon'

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
  includeIndicative: boolean
  onStartChange: (placeId: string) => void
  onDestinationChange: (result: CampusSearchResult | null) => void
  onIncludeIndicativeChange: (value: boolean) => void
  onSwap: () => void
  onClear: () => void
  onOpenIndoor: (floorId?: string) => void
  onSelectRoom: (room: IndoorRoom) => void
  onOpenData: () => void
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
  includeIndicative,
  onStartChange,
  onDestinationChange,
  onIncludeIndicativeChange,
  onSwap,
  onClear,
  onOpenIndoor,
  onSelectRoom,
  onOpenData,
  mode,
  onModeChange,
  onClose,
}: DirectionsPanelProps) {
  const index = useMemo(
    () => buildSearchIndex(places, facilities, indoor, categories),
    [places, facilities, indoor, categories],
  )
  const startOptions = useMemo(() => index.filter((result) => result.kind === 'building'), [index])
  const destinationRoom = useMemo(() => {
    if (!indoor || !destination?.roomId) return null
    for (const floor of indoor.floors) {
      const room = floor.rooms.find((entry) => entry.id === destination.roomId)
      if (room) return room
    }
    return null
  }, [indoor, destination])

  const examples = useMemo(() => {
    const picks = [
      index.find((result) => result.roomId === 'second-216'),
      index.find((result) => result.roomId === 'first-113'),
      index.find((result) => result.kind === 'building' && result.buildingId === 'padmabhushan'),
      index.find((result) => result.kind === 'building' && result.buildingId === 'sports-complex'),
    ]
    return picks.filter((entry): entry is CampusSearchResult => Boolean(entry))
  }, [index])

  const canSwap = Boolean(
    destination && start && destination.buildingId !== start.buildingId,
  )

  const relevantVerification = useMemo(() => {
    if (!navigation) return []
    const ids = new Set<string>()
    if (start) ids.add(start.buildingId)
    if (destination) ids.add(destination.buildingId)
    return navigation.verification
      .filter((item) => item.affects.some((id) => ids.has(id)) || item.id === 'indoor-corridor-graph')
      .slice(0, 4)
  }, [navigation, start, destination])

  return (
    <aside className="panel panel--left directions-panel" aria-label="Campus directions">
      <div className="panel__top">
        <div>
          <p className="eyebrow">Outdoor + indoor</p>
          <h2 className="panel__title">Directions</h2>
        </div>
        <button type="button" className="icon-btn panel__close" onClick={onClose} aria-label="Close directions panel">
          <Icon name="close" size={18} />
        </button>
      </div>

      <ExploreTabs mode={mode} onModeChange={onModeChange} />

      <div className="route-fields">
        <EndpointPicker
          label="From"
          icon="locate"
          selected={start}
          options={startOptions}
          placeholder="Choose an outdoor starting point"
          onSelect={(result) => onStartChange(result.buildingId)}
        />
        <button
          type="button"
          className="route-swap"
          onClick={onSwap}
          disabled={!canSwap}
          title={
            canSwap
              ? 'Swap start and destination (the destination building becomes the start)'
              : 'Choose two different places before swapping'
          }
          aria-label="Swap start and destination"
        >
          <Icon name="reset" size={16} />
        </button>
        <EndpointPicker
          label="To"
          icon="pin"
          selected={destination}
          options={index}
          placeholder="Search a building, room, department or facility"
          onSelect={(result) => onDestinationChange(result)}
          onClear={() => onDestinationChange(null)}
        />
      </div>

      {destination && (
        <button type="button" className="text-btn route-clear" onClick={onClear}>
          Clear route
        </button>
      )}

      <label className="route-toggle">
        <input
          type="checkbox"
          checked={includeIndicative}
          onChange={(event) => onIncludeIndicativeChange(event.target.checked)}
        />
        <span>
          <strong>Include indicative campus-road segments</strong>
          <small>The loop road and west-parking link are drawn but not verified as pedestrian routes.</small>
        </span>
      </label>

      {!navigation ? (
        <div className="route-empty">
          <Icon name={navigationError ? 'warning' : 'compass'} size={22} />
          <p>{navigationError ? 'Routing data could not be loaded.' : 'Loading routing data…'}</p>
          {navigationError && <small>{navigationError}</small>}
        </div>
      ) : !destination ? (
        <section className="panel-section" aria-live="polite">
          <div className="empty-state route-empty">
            <Icon name="compass" size={24} />
            <p>Choose a destination</p>
            <small>
              Search by building, room number, room name, department or facility. Verified walking paths are used by
              default; unverified segments stay off until you enable them.
            </small>
          </div>

          <div className="section-heading section-heading--tight">
            <h3>Try a destination</h3>
            <span className="section-note">Examples</span>
          </div>
          <div className="route-examples">
            {examples.map((result) => (
              <button
                key={result.id}
                type="button"
                className="route-example"
                onClick={() => onDestinationChange(result)}
              >
                <span className="route-example__badge" style={{ background: result.color }}>
                  {result.badge}
                </span>
                <span>
                  <strong>{result.title}</strong>
                  <small>{result.subtitle}</small>
                </span>
              </button>
            ))}
          </div>

          <IndoorFoundation navigation={navigation} />
        </section>
      ) : routeState && !routeState.ok ? (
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

          {routeState.failure.indicativeAlternative && (
            <div className="route-warning route-warning--inline">
              <Icon name="warning" size={16} />
              <div>
                <p>
                  An indicative route exists using campus-road segments. Those segments are not verified as a
                  pedestrian route.
                </p>
                <button
                  type="button"
                  className="btn btn--ghost btn--small"
                  onClick={() => onIncludeIndicativeChange(true)}
                >
                  Preview indicative route
                </button>
              </div>
            </div>
          )}

          <VerificationBlock items={relevantVerification} onOpenData={onOpenData} />
        </section>
      ) : routeState?.ok ? (
        <section className="panel-section" aria-live="polite">
          <RouteSummary
            routeState={routeState}
            start={start}
            destination={destination}
            onDisableIndicative={() => onIncludeIndicativeChange(false)}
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

          <DestinationCard
            destination={destination}
            room={destinationRoom}
            indoor={indoor}
            onOpenIndoor={onOpenIndoor}
            onSelectRoom={onSelectRoom}
          />

          <IndoorFoundation navigation={navigation} />

          <VerificationBlock items={relevantVerification} onOpenData={onOpenData} />
        </section>
      ) : null}

      <button type="button" className="data-panel-card" onClick={onOpenData}>
        <span className="data-panel-card__icon">
          <Icon name="layers" size={19} />
        </span>
        <span>
          <strong>Routing data &amp; sources</strong>
          <small>Paths, entrances, confidence and the missing indoor graph</small>
        </span>
        <Icon name="chevron-right" size={16} />
      </button>

      <p className="panel__footer">Phase 3 · Search &amp; directions</p>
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
}: {
  label: string
  icon: 'locate' | 'pin'
  selected: CampusSearchResult | null
  options: CampusSearchResult[]
  placeholder: string
  onSelect: (result: CampusSearchResult) => void
  onClear?: () => void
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
          aria-label={label === 'From' ? 'Starting point' : 'Destination'}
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
  onDisableIndicative,
}: {
  routeState: Extract<RouteState, { ok: true }>
  start: CampusSearchResult | null
  destination: CampusSearchResult
  onDisableIndicative: () => void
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
              The internal loop road or west-parking link is not confirmed as a pedestrian route. Verify the footway
              on site, or switch back to verified-only routing.
            </p>
            <button type="button" className="text-btn" onClick={onDisableIndicative}>
              Use verified paths only
            </button>
          </div>
        </div>
      )}
    </>
  )
}

function DestinationCard({
  destination,
  room,
  indoor,
  onOpenIndoor,
  onSelectRoom,
}: {
  destination: CampusSearchResult
  room: IndoorRoom | null
  indoor: IndoorData | null
  onOpenIndoor: (floorId?: string) => void
  onSelectRoom: (room: IndoorRoom) => void
}) {
  const hasIndoor = indoor?.buildingId === destination.buildingId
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
              ? 'Building-level destination. The exact room and entrance are not recorded; verify indoors.'
              : 'Outdoor position recorded. The entrance and step-free access still need an on-site check.'}
        </p>
        <div className="route-destination__actions">
          {room && (
            <button type="button" className="btn btn--primary btn--small" onClick={() => onSelectRoom(room)}>
              <Icon name="pin" size={14} />
              Open room on floor map
            </button>
          )}
          {hasIndoor && (
            <button
              type="button"
              className="btn btn--ghost btn--small"
              onClick={() => onOpenIndoor(destination.floorId)}
            >
              <Icon name="layers" size={14} />
              {destination.floorId ? 'Open floor overview' : 'Open indoor maps'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function IndoorFoundation({ navigation }: { navigation: NavigationData }) {
  const indoor = navigation.indoor
  return (
    <div className="route-block indoor-foundation">
      <div className="section-heading section-heading--tight">
        <h3>Indoor routing foundation</h3>
        <span className={`route-status route-status--${indoor.status}`}>{indoor.status}</span>
      </div>
      <p>{indoor.reason}</p>
      {indoor.missing.length > 0 && (
        <ul className="verify-list">
          {indoor.missing.map((item) => (
            <li key={item}>
              <Icon name="warning" size={14} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function VerificationBlock({
  items,
  onOpenData,
}: {
  items: NavigationData['verification']
  onOpenData: () => void
}) {
  if (items.length === 0) return null
  return (
    <div className="route-block">
      <div className="section-heading section-heading--tight">
        <h3>Needs verification</h3>
        <button type="button" className="text-btn" onClick={onOpenData}>
          All data
        </button>
      </div>
      <ul className="verify-list">
        {items.map((item) => (
          <li key={item.id}>
            <Icon name="warning" size={14} />
            <span>
              <strong>{item.label}.</strong> {item.detail}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
