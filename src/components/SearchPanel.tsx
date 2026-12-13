import { useMemo, type ReactNode } from 'react'
import type {
  CampusData,
  CampusFacility,
  CampusPlace,
  CampusSearchResult,
  Category,
  IndoorData,
  IndoorRoom,
  QuickLink,
} from '../types'
import { buildSearchIndex, searchCampus } from '../lib/search'
import { ExploreTabs, type ExploreMode } from './ExploreTabs'
import { Icon, type IconName } from './Icon'

interface SearchPanelProps {
  campus: CampusData
  places: CampusPlace[]
  categories: Category[]
  facilities: CampusFacility[]
  quickLinks: QuickLink[]
  indoor: IndoorData | null
  query: string
  onQueryChange: (value: string) => void
  category: string
  onCategoryChange: (value: string) => void
  onSelect: (id: string) => void
  onQuickLink: (link: QuickLink) => void
  onFacility: (facility: CampusFacility) => void
  onSelectRoom: (room: IndoorRoom) => void
  mode: ExploreMode
  onModeChange: (mode: ExploreMode) => void
  onOpenData: () => void
  onClose: () => void
}

export function SearchPanel({
  campus,
  places,
  categories,
  facilities,
  quickLinks,
  indoor,
  query,
  onQueryChange,
  category,
  onCategoryChange,
  onSelect,
  onQuickLink,
  onFacility,
  onSelectRoom,
  mode,
  onModeChange,
  onOpenData,
  onClose,
}: SearchPanelProps) {
  const index = useMemo(
    () => buildSearchIndex(places, facilities, indoor, categories),
    [places, facilities, indoor, categories],
  )
  const results = useMemo(() => searchCampus(index, query, 400), [index, query])

  const categoryById = useMemo(
    () => new Map(places.map((place) => [place.id, place.category])),
    [places],
  )
  const matchesCategory = useMemo(
    () => (result: CampusSearchResult) =>
      category === 'all' || categoryById.get(result.buildingId) === category,
    [category, categoryById],
  )
  const filteredResults = useMemo(
    () => results.filter((result) => matchesCategory(result)),
    [results, matchesCategory],
  )

  const buildingResults = useMemo(
    () => filteredResults.filter((result) => result.kind === 'building'),
    [filteredResults],
  )
  const roomMatches = useMemo(
    () => filteredResults.filter((result) => result.kind === 'room'),
    [filteredResults],
  )
  const roomResults = useMemo(() => roomMatches.slice(0, 24), [roomMatches])
  const facilityResults = useMemo(
    () => filteredResults.filter((result) => result.kind === 'facility'),
    [filteredResults],
  )
  const departmentResults = useMemo(
    () => filteredResults.filter((result) => result.kind === 'department'),
    [filteredResults],
  )
  const totalResults =
    buildingResults.length + roomMatches.length + facilityResults.length + departmentResults.length
  const hiddenByFilter = results.length - filteredResults.length
  const activeCategory = categories.find((entry) => entry.id === category)

  const parking = useMemo(
    () => places.filter((place) => place.category === 'parking'),
    [places],
  )

  const showResults = query.trim().length > 0 || category !== 'all'
  const mainBlock = places.find((place) => place.id === 'main-academic')
  const mappedPlaces = places.length
  const academicCount = places.filter(
    (place) => place.category === 'academic' && place.kind === 'building',
  ).length

  const handleResult = (result: CampusSearchResult) => {
    if (result.kind === 'room' && result.roomId && indoor) {
      for (const floor of indoor.floors) {
        const room = floor.rooms.find((entry) => entry.id === result.roomId)
        if (room) {
          onSelectRoom(room)
          return
        }
      }
    }
    if (result.kind === 'facility') {
      const facility = facilities.find((entry) => `facility:${entry.id}` === result.id)
      if (facility) {
        onFacility(facility)
        return
      }
    }
    onSelect(result.buildingId)
  }

  const clearAll = () => {
    onQueryChange('')
    onCategoryChange('all')
  }

  return (
    <aside className="panel panel--left" aria-label="Campus search and directions">
      <div className="panel__top">
        <div>
          <p className="eyebrow">Explore the campus</p>
          <h2 className="panel__title">Find your way</h2>
        </div>
        <button type="button" className="icon-btn panel__close" onClick={onClose} aria-label="Close search panel">
          <Icon name="close" size={18} />
        </button>
      </div>

      <ExploreTabs mode={mode} onModeChange={onModeChange} />

      <label className="search-field">
        <Icon name="search" size={18} />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Building, room number, facility…"
          aria-label="Search buildings, rooms, departments, classrooms and facilities"
        />
        {query.length > 0 && (
          <button
            type="button"
            className="search-field__clear"
            onClick={() => onQueryChange('')}
            aria-label="Clear search"
          >
            <Icon name="close" size={15} />
          </button>
        )}
      </label>
      <p className="search-hint">
        Searches building names, room numbers, room names, departments and facilities. Partial matches work.
      </p>

      <div className="category-chips" role="group" aria-label="Filter by building category">
        <button
          type="button"
          className={`chip${category === 'all' ? ' is-active' : ''}`}
          onClick={() => onCategoryChange('all')}
        >
          All
          <span className="chip__count">{places.length}</span>
        </button>
        {categories.map((entry) => {
          const count = places.filter((place) => place.category === entry.id).length
          return (
            <button
              key={entry.id}
              type="button"
              className={`chip${category === entry.id ? ' is-active' : ''}`}
              onClick={() => onCategoryChange(entry.id)}
            >
              {entry.label}
              <span className="chip__count">{count}</span>
            </button>
          )
        })}
      </div>

      {category !== 'all' && (
        <div className="filter-scope" role="status">
          <span className="filter-scope__dot" aria-hidden="true" />
          <span>
            Showing <strong>{activeCategory?.label ?? category}</strong> places only. The map, directory and search
            results use the same filter.
          </span>
          <button type="button" className="text-btn" onClick={() => onCategoryChange('all')}>
            Show all
          </button>
        </div>
      )}

      {showResults ? (
        <section className="panel-section" aria-live="polite">
          <div className="section-heading">
            <h3>{totalResults === 1 ? '1 result' : `${totalResults} results`}</h3>
            {(query || category !== 'all') && (
              <button type="button" className="text-btn" onClick={clearAll}>
                Clear
              </button>
            )}
          </div>

          {hiddenByFilter > 0 && query.trim().length > 0 && (
            <div className="filter-hidden" role="status">
              <Icon name="info" size={15} />
              <span>
                {hiddenByFilter} more {hiddenByFilter === 1 ? 'result is' : 'results are'} hidden by the{' '}
                <strong>{activeCategory?.label ?? category}</strong> filter.
              </span>
              <button type="button" className="text-btn" onClick={() => onCategoryChange('all')}>
                Reveal
              </button>
            </div>
          )}

          {totalResults === 0 ? (
            <div className="empty-state">
              <Icon name="search" size={22} />
              <p>No matches found.</p>
              <small>
                Try “library”, “lab”, “canteen”, “216”, “administration”, “parking” or a building abbreviation.
              </small>
            </div>
          ) : (
            <>
              {buildingResults.length > 0 && (
                <ResultGroup title="Buildings & places" count={buildingResults.length}>
                  {buildingResults.map((result) => (
                    <ResultRow key={result.id} result={result} onSelect={handleResult} />
                  ))}
                </ResultGroup>
              )}

              {roomResults.length > 0 && (
                <ResultGroup
                  title="Rooms"
                  count={roomMatches.length}
                  note={
                    roomResults.length < roomMatches.length
                      ? `Showing ${roomResults.length} of ${roomMatches.length}`
                      : 'Building and floor shown'
                  }
                >
                  {roomResults.map((result) => (
                    <ResultRow key={result.id} result={result} onSelect={handleResult} />
                  ))}
                </ResultGroup>
              )}

              {facilityResults.length > 0 && (
                <ResultGroup title="Facilities" count={facilityResults.length}>
                  {facilityResults.map((result) => (
                    <ResultRow key={result.id} result={result} onSelect={handleResult} />
                  ))}
                </ResultGroup>
              )}

              {departmentResults.length > 0 && (
                <ResultGroup title="Departments" count={departmentResults.length}>
                  {departmentResults.map((result) => (
                    <ResultRow key={result.id} result={result} onSelect={handleResult} />
                  ))}
                </ResultGroup>
              )}
            </>
          )}
        </section>
      ) : (
        <>
          <section className="panel-section">
            <div className="section-heading">
              <h3>Quick navigation</h3>
            </div>
            <div className="quick-grid">
              {quickLinks.map((link) => (
                <button
                  key={link.label}
                  type="button"
                  className="quick-card"
                  onClick={() => onQuickLink(link)}
                >
                  <span className="quick-card__icon">
                    <Icon name={link.icon as IconName} size={18} />
                  </span>
                  <span>{link.label}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="panel-section">
            <div className="section-heading">
              <h3>Parking</h3>
              <span className="section-note">Indicative</span>
            </div>
            <div className="mini-list">
              {parking.map((place) => (
                <button
                  key={place.id}
                  type="button"
                  className="mini-row"
                  onClick={() => onSelect(place.id)}
                >
                  <span className="mini-row__icon mini-row__icon--blue">
                    <Icon name="parking" size={18} />
                  </span>
                  <span className="mini-row__body">
                    <strong>{place.name}</strong>
                    <small>Position to verify on site</small>
                  </span>
                  <Icon name="chevron-right" size={15} />
                </button>
              ))}
            </div>
          </section>

          <section className="panel-section">
            <div className="section-heading">
              <h3>Important facilities</h3>
            </div>
            <div className="mini-list">
              {facilities.slice(0, 5).map((facility) => (
                <button
                  key={facility.id}
                  type="button"
                  className="mini-row"
                  onClick={() => onFacility(facility)}
                >
                  <span className="mini-row__icon">
                    <Icon name={facility.icon as IconName} size={17} />
                  </span>
                  <span className="mini-row__body">
                    <strong>{facility.label}</strong>
                    <small>Inside the main academic block</small>
                  </span>
                  <Icon name="chevron-right" size={15} />
                </button>
              ))}
            </div>
          </section>

          <section className="panel-section">
            <div className="overview-card">
              <div className="overview-card__head">
                <span className="overview-card__icon">
                  <Icon name="building" size={20} />
                </span>
                <div>
                  <h3>Campus at a glance</h3>
                  <p>{campus.shortName}</p>
                </div>
              </div>
              <div className="overview-stats">
                <div>
                  <strong>{mappedPlaces}</strong>
                  <span>mapped places</span>
                </div>
                <div>
                  <strong>G+{Math.max((mainBlock?.floors.length ?? 1) - 1, 0)}</strong>
                  <span>academic block</span>
                </div>
                <div>
                  <strong>{academicCount}</strong>
                  <span>academic buildings</span>
                </div>
              </div>
              <button type="button" className="data-note" onClick={onOpenData}>
                <Icon name="info" size={15} />
                <span>Outdoor map traced from the supplied satellite image. Not survey-grade.</span>
                <Icon name="chevron-right" size={14} />
              </button>
            </div>
          </section>
        </>
      )}

      <p className="panel__footer">Phase 3 · Smart search &amp; directions</p>
    </aside>
  )
}

function ResultGroup({
  title,
  count,
  note,
  children,
}: {
  title: string
  count: number
  note?: string
  children: ReactNode
}) {
  return (
    <div className="smart-group">
      <div className="smart-group__head">
        <h4>{title}</h4>
        <span>
          {count}
          {note ? ` · ${note}` : ''}
        </span>
      </div>
      <div className="result-list smart-result-list">{children}</div>
    </div>
  )
}

function ResultRow({
  result,
  onSelect,
}: {
  result: CampusSearchResult
  onSelect: (result: CampusSearchResult) => void
}) {
  return (
    <button type="button" className="result-card smart-result" onClick={() => onSelect(result)}>
      <span className="smart-result__badge" style={{ background: result.color }}>
        {result.badge}
      </span>
      <span className="result-card__body">
        <span className="result-card__name">{result.title}</span>
        <span className="result-card__meta">
          {result.subtitle}
          {result.confidence && result.confidence !== 'verified' && <em> · verify</em>}
        </span>
      </span>
      <Icon name={result.kind === 'room' ? 'pin' : result.kind === 'facility' ? 'layers' : 'chevron-right'} size={15} />
    </button>
  )
}
