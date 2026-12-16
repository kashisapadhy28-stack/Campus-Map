import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import type {
  CampusFacility,
  CampusPlace,
  CampusSearchResult,
  Category,
  IndoorData,
  NavigationData,
  RouteState,
  UserLocation,
} from '../types'
import { getFloorDefaultOrigin, isIndoorRouteFloorSupported } from '../lib/indoorRouting'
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
  mode: ExploreMode
  onModeChange: (mode: ExploreMode) => void
  activeIndoorFloorId?: string | null
  indoorStartId?: string
  onIndoorStartChange?: (startId: string) => void
  onFloorSelect?: (floorId: string) => void
  onScopeChange?: (scope: NavScope) => void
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
  mode,
  onModeChange,
  activeIndoorFloorId = null,
  indoorStartId = 'main-entrance',
  onIndoorStartChange,
  onFloorSelect,
  onScopeChange,
  onClose,
}: DirectionsPanelProps) {
  const [scopeOverride, setScopeOverride] = useState<NavScope | null>(null)
  const [selectedFloorId, setSelectedFloorId] = useState<string | null>(null)
  const navScope: NavScope =
    scopeOverride ??
    (destination ? (destination.kind === 'building' ? 'outdoor' : 'indoor') : 'outdoor')

  const index = useMemo(
    () => buildSearchIndex(places, facilities, indoor, categories),
    [places, facilities, indoor, categories],
  )
  const buildingStartOptions = useMemo(() => index.filter((result) => result.kind === 'building'), [index])
  const allIndoorOptions = useMemo(() => index.filter((result) => result.kind !== 'building'), [index])
  const routeFloorId =
    activeIndoorFloorId && isIndoorRouteFloorSupported(activeIndoorFloorId) ? activeIndoorFloorId : null
  const floorStartOptions = useMemo(() => {
    if (!routeFloorId) return buildingStartOptions
    const origin = getFloorDefaultOrigin(routeFloorId)
    const floorLabel = indoor?.floors.find((entry) => entry.id === routeFloorId)?.label ?? routeFloorId
    const entrance: CampusSearchResult = {
      id: `${routeFloorId}-${origin.id}`,
      kind: 'room',
      title: origin.title,
      subtitle: origin.subtitle,
      buildingId: 'main-academic',
      buildingName: "Vasantdada Patil Pratishthan's College of Engineering and Visual Arts",
      buildingShortName: 'Main Academic Block',
      floorId: routeFloorId,
      floorLabel,
      roomId: origin.id,
      badge: 'IN',
      color: '#dc2626',
      confidence: 'verified',
      searchText: `${origin.title} ${origin.subtitle}`.toLowerCase(),
    }
    const floorRooms = allIndoorOptions.filter((r) => r.floorId === routeFloorId && Boolean(r.roomId))
    return [entrance, ...floorRooms, ...buildingStartOptions]
  }, [routeFloorId, indoor, allIndoorOptions, buildingStartOptions])
  const isRoutableOpen = Boolean(routeFloorId) && navScope === 'indoor'
  const startOptions = isRoutableOpen ? floorStartOptions : buildingStartOptions
  const displayedStart = useMemo(() => {
    if (isRoutableOpen) {
      return floorStartOptions.find((entry) => entry.roomId === indoorStartId) ?? floorStartOptions[0]
    }
    return start
  }, [isRoutableOpen, floorStartOptions, indoorStartId, start])
  const destinationOptions = useMemo(() => {
    if (navScope === 'outdoor') {
      return index.filter((result) => result.kind === 'building')
    }
    if (selectedFloorId) {
      return allIndoorOptions.filter((result) => result.floorId === selectedFloorId)
    }
    return allIndoorOptions
  }, [index, navScope, allIndoorOptions, selectedFloorId])
  const activeFloorId = selectedFloorId ?? (navScope === 'indoor' ? destination?.floorId ?? null : null)

  const canSwap = Boolean(
    (routeFloorId && destination?.floorId === routeFloorId) ||
      (destination && start && destination.buildingId !== start.buildingId),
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
          onClick={() => {
            setScopeOverride('outdoor')
            setSelectedFloorId(null)
            onScopeChange?.('outdoor')
          }}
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

      {navScope === 'indoor' && indoor && indoor.floors.length > 0 && (
        <div className="floor-strip" role="group" aria-label="Filter indoor floor">
          {indoor.floors.map((entry) => {
            const active = activeFloorId === entry.id
            return (
              <button
                key={entry.id}
                type="button"
                className={`floor-chip${active ? ' is-active' : ''}`}
                aria-pressed={active}
                title={`${entry.label} floor`}
                onClick={() => {
                  setSelectedFloorId((prev) => (prev === entry.id ? null : entry.id))
                  onFloorSelect?.(entry.id)
                }}
              >
                <span>{entry.shortLabel}</span>
              </button>
            )
          })}
        </div>
      )}

      <div className="route-fields">
        <EndpointPicker
          label="Source"
          icon="locate"
          selected={displayedStart}
          options={startOptions}
          placeholder="Choose where you are starting from"
          onSelect={(result) => {
            if (result.roomId) {
              onIndoorStartChange?.(result.roomId)
            } else {
              onIndoorStartChange?.(getFloorDefaultOrigin(routeFloorId ?? 'ground').id)
              onStartChange(result.buildingId)
            }
          }}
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
          fallbackOptions={navScope === 'indoor' ? allIndoorOptions : undefined}
          placeholder={
            navScope === 'outdoor'
              ? 'Search outdoor destination (e.g. Turf, Sports, Gate)'
              : 'Search indoor room or facility (e.g. Library, 216)'
          }
          onSelect={(result) => {
            setScopeOverride(null)
            setSelectedFloorId(null)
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
      ) : null}
    </aside>
  )
}

function EndpointPicker({
  label,
  icon,
  selected,
  options,
  fallbackOptions,
  placeholder,
  onSelect,
  onClear,
  extraAction,
}: {
  label: string
  icon: 'locate' | 'pin'
  selected: CampusSearchResult | null
  options: CampusSearchResult[]
  fallbackOptions?: CampusSearchResult[]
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
    if (!trimmed) return options.slice(0, 14)
    const primary = searchCampus(options, trimmed, 10)
    if (primary.length > 0 || !fallbackOptions) return primary
    return searchCampus(fallbackOptions, trimmed, 10)
  }, [options, fallbackOptions, query])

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
