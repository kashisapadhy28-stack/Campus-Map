import { useMemo } from 'react'
import type { CampusFacility, CampusPlace, Category, IndoorData, QrRecord } from '../types'
import { ConfidenceBadge } from './ConfidenceBadge'
import { Icon, type IconName } from './Icon'
import { QrCard } from './QrCard'

interface BuildingPanelProps {
  places: CampusPlace[]
  categories: Category[]
  facilities: CampusFacility[]
  category: string
  selected: CampusPlace | null
  indoor: IndoorData | null
  qrRecord?: QrRecord | null
  onSelect: (id: string) => void
  onFacility: (facility: CampusFacility) => void
  onCategoryChange: (value: string) => void
  onClose: () => void
  onBack: () => void
  onZoom: () => void
  onShare: () => void
  onOpenData: () => void
  onOpenIndoor: (floorId?: string) => void
  onDirections: (buildingId: string) => void
}

export function BuildingPanel({
  places,
  categories,
  facilities,
  category,
  selected,
  indoor,
  qrRecord,
  onSelect,
  onFacility,
  onCategoryChange,
  onClose,
  onBack,
  onZoom,
  onShare,
  onOpenData,
  onOpenIndoor,
  onDirections,
}: BuildingPanelProps) {
  const categoryMap = useMemo(
    () => new Map(categories.map((entry) => [entry.id, entry])),
    [categories],
  )
  const visiblePlaces = useMemo(
    () => (category === 'all' ? places : places.filter((place) => place.category === category)),
    [places, category],
  )
  const activeCategory = categories.find((entry) => entry.id === category)

  if (!selected) {
    return (
      <aside className="panel panel--right" aria-label="Campus buildings">
        <div className="panel__top">
          <div>
            <p className="eyebrow">Campus directory</p>
            <h2 className="panel__title">Select a building</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close building panel">
            <Icon name="close" size={18} />
          </button>
        </div>
        <p className="panel__intro">
          Tap a card below to highlight it on the map and zoom in. Outdoor footprints are stylised traces of the
          supplied satellite image.
        </p>

        {category !== 'all' && (
          <div className="filter-scope" role="status">
            <span className="filter-scope__dot" aria-hidden="true" />
            <span>
              Showing {visiblePlaces.length} of {places.length} places ·{' '}
              <strong>{activeCategory?.label ?? category}</strong>
            </span>
            <button type="button" className="text-btn" onClick={() => onCategoryChange('all')}>
              Show all
            </button>
          </div>
        )}

        <div className="building-list">
          {visiblePlaces.map((place) => {
            const placeCategory = categoryMap.get(place.category)
            return (
              <button
                key={place.id}
                type="button"
                className={`building-card building-card--${place.category}`}
                onClick={() => onSelect(place.id)}
              >
                <span className={`abbr-badge abbr-badge--${place.category}`}>{place.abbr}</span>
                <span className="building-card__body">
                  <span className="building-card__name">{place.name}</span>
                  <span className="building-card__meta">
                    <span className={`cat-dot cat-dot--${place.category}`} aria-hidden="true" />
                    {placeCategory?.label ?? place.category}
                    {place.confidence !== 'verified' && (
                      <span className="building-card__flag"> · verify</span>
                    )}
                  </span>
                </span>
                <Icon name="chevron-right" size={17} />
              </button>
            )
          })}
        </div>

        {visiblePlaces.length === 0 && (
          <div className="empty-state">
            <Icon name="search" size={22} />
            <p>No places in this category.</p>
            <small>Choose “Show all” to return to the full campus directory.</small>
          </div>
        )}

        <button type="button" className="data-panel-card" onClick={onOpenData}>
          <span className="data-panel-card__icon">
            <Icon name="layers" size={19} />
          </span>
          <span>
            <strong>Map data &amp; sources</strong>
            <small>What was traced, what is uncertain, and what comes next.</small>
          </span>
          <Icon name="chevron-right" size={16} />
        </button>

        <p className="panel__footer">Phase 4 · QR wayfinding &amp; indoor maps</p>
      </aside>
    )
  }

  const selectedCategory = categoryMap.get(selected.category)
  const hasContact = Boolean(selected.contact.phone || selected.contact.website || selected.contact.email)
  const hasIndoor = Boolean(indoor && indoor.buildingId === selected.id)
  const indoorFloors = hasIndoor ? indoor!.floors : []
  const selectedFacilities = facilities.filter((facility) => facility.buildingId === selected.id)

  return (
    <aside className="panel panel--right" aria-label={`${selected.name} details`}>
      <div className="detail-topbar">
        <button type="button" className="text-btn text-btn--back" onClick={onBack}>
          <Icon name="arrow-left" size={15} />
          All places
        </button>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close building panel">
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="detail-hero">
        {selected.photo ? (
          <img src={selected.photo} alt={selected.name} className="detail-hero__photo" />
        ) : (
          <div className={`detail-hero__placeholder detail-hero__placeholder--${selected.category}`}>
            <Icon name="building" size={46} strokeWidth={1.4} />
            <span>{selected.abbr}</span>
            <small>No verified photograph supplied</small>
          </div>
        )}
      </div>

      <div className="detail-head">
        <div className="detail-head__badges">
          <span className={`abbr-badge abbr-badge--${selected.category}`}>{selected.abbr}</span>
          <span className="cat-label">
            <span className={`cat-dot cat-dot--${selected.category}`} aria-hidden="true" />
            {selectedCategory?.label ?? selected.category}
          </span>
        </div>
        <h2>{selected.name}</h2>
        <p className="detail-short">{selected.shortName}</p>
        <div className="detail-meta-row">
          <ConfidenceBadge confidence={selected.confidence} />
          <span className="kind-label">{kindLabel(selected.kind)}</span>
        </div>
        <div className="detail-actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => onDirections(selected.id)}
          >
            <Icon name="compass" size={16} />
            Directions to here
          </button>
          {hasIndoor && (
            <button type="button" className="btn btn--ghost" onClick={() => onOpenIndoor()}>
              <Icon name="layers" size={16} />
              Open indoor maps
            </button>
          )}
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onZoom}
          >
            <Icon name="locate" size={16} />
            Zoom on map
          </button>
          <button type="button" className="btn btn--ghost" onClick={onShare}>
            <Icon name="share" size={15} />
            Copy link
          </button>
        </div>
      </div>

      <section className="detail-section">
        <h3>About</h3>
        <p>{selected.description}</p>
      </section>

      <section className="detail-section">
        <div className="section-heading section-heading--tight">
          <h3>Location verification</h3>
          <ConfidenceBadge confidence={selected.confidence} />
        </div>
        <p>
          {selected.confidence === 'verified'
            ? 'The building name and footprint position are confirmed in the supplied satellite reference. Entrance positions, step-free access and opening hours still need an on-site check.'
            : selected.confidence === 'partial'
              ? 'The building is visible in the supplied reference, but its full name, function or entrance position is only partly confirmed. Treat the footprint as an approximate trace and verify it on site.'
              : 'This place is shown indicatively. Its position and markings are traced from paved space in the satellite reference and are not survey-accurate. Verify before printing or mounting signage.'}
        </p>
        <p className="fine-print">
          No verified building photograph is supplied. The panel keeps a clean placeholder instead of using an
          unrelated internet image.
        </p>
      </section>

      {selectedFacilities.length > 0 && (
        <section className="detail-section">
          <div className="section-heading section-heading--tight">
            <h3>Facilities in this building</h3>
            <span className="section-note">{selectedFacilities.length}</span>
          </div>
          <div className="facility-list">
            {selectedFacilities.map((facility) => (
              <button
                key={facility.id}
                type="button"
                className="facility-card"
                onClick={() => onFacility(facility)}
              >
                <span className="facility-card__icon">
                  <Icon name={facility.icon as IconName} size={17} />
                </span>
                <span className="facility-card__body">
                  <strong>{facility.label}</strong>
                  <small>
                    {facility.floorIds.length > 0
                      ? `${facility.floorIds.map((id) => id[0].toUpperCase() + id.slice(1)).join(', ')} floor`
                      : 'Floor not recorded'}{' '}
                    · building-level marker
                  </small>
                </span>
                <Icon name="chevron-right" size={15} />
              </button>
            ))}
          </div>
          <p className="fine-print">
            Facility markers on the outdoor map show the building only. Exact room positions are not recorded
            outdoors; open a facility to see the linked rooms and floors.
          </p>
        </section>
      )}

      {hasIndoor && (
        <section className="detail-section indoor-cta">
          <div className="section-heading section-heading--tight">
            <h3>Indoor floor maps</h3>
            <span className="section-note">AICTE plan</span>
          </div>
          <p>
            Seven interactive floor plans are available for this block, cropped directly from the AICTE architect
            plan. Pick a floor to open it.
          </p>
          <div className="indoor-floor-grid">
            {indoorFloors.map((floor) => (
              <button
                key={floor.id}
                type="button"
                className="indoor-floor-card"
                onClick={() => onOpenIndoor(floor.id)}
              >
                <span className="indoor-floor-card__badge">{floor.shortLabel}</span>
                <span className="indoor-floor-card__body">
                  <strong>{floor.label} floor</strong>
                  <small>{floor.roomCount} rooms · {floor.pinnedCount} pins</small>
                </span>
                <Icon name="chevron-right" size={15} />
              </button>
            ))}
          </div>
        </section>
      )}

      {qrRecord && (
        <section className="detail-section">
          <div className="section-heading section-heading--tight">
            <h3>QR identification</h3>
            <span className="section-note">Phase 4</span>
          </div>
          <p className="qr-panel-lede">
            This code is the building&apos;s permanent entrance link. It opens this information page, including the
            floor directory, departments and facilities.
          </p>
          <QrCard
            record={qrRecord}
            context={selected.confidence === 'verified' ? 'Entrance board · A2' : 'Draft board · verify first'}
            compact
          />
        </section>
      )}

      <div className="fact-grid">
        <div className="fact">
          <span>Type</span>
          <strong>{kindLabel(selected.kind)}</strong>
        </div>
        <div className="fact">
          <span>Floors</span>
          <strong>{selected.floors.length > 1 ? `G+${selected.floors.length - 1}` : '—'}</strong>
        </div>
        <div className="fact">
          <span>Facilities mapped</span>
          <strong>{selected.facilities.length}</strong>
        </div>
      </div>

      <section className="detail-section">
        <h3>Departments</h3>
        {selected.departments.length > 0 ? (
          <div className="tag-row">
            {selected.departments.map((department) => (
              <span key={department} className="tag">
                {department}
              </span>
            ))}
          </div>
        ) : (
          <p className="muted">Not confirmed from the available sources.</p>
        )}
      </section>

      <section className="detail-section">
        <h3>Facilities</h3>
        {selected.facilities.length > 0 ? (
          <div className="tag-row">
            {selected.facilities.map((facility) => (
              <span key={facility} className="tag tag--soft">
                {facility}
              </span>
            ))}
          </div>
        ) : (
          <p className="muted">No facilities are confirmed for this place yet.</p>
        )}
      </section>

      <section className="detail-section">
        <h3>Entrances &amp; access</h3>
        <ul className="info-list">
          {selected.entrances.map((entrance) => (
            <li key={entrance}>
              <Icon name="gate" size={15} />
              <span>{entrance}</span>
            </li>
          ))}
        </ul>
      </section>

      {selected.floorSummary.length > 0 && (
        <section className="detail-section">
          <div className="section-heading section-heading--tight">
            <h3>Floor directory</h3>
            <span className="section-note">AICTE plan</span>
          </div>
          <div className="floor-accordion">
            {selected.floorSummary.map((floor) => (
              <details key={floor.level} className="floor-row">
                <summary>
                  <span className="floor-row__level">{floor.level}</span>
                  <span className="floor-row__count">{floor.use.split(',').length} zones</span>
                  <Icon name="chevron-right" size={15} />
                </summary>
                <p>{floor.use}</p>
              </details>
            ))}
          </div>
          <p className="fine-print">
            Floor summaries are extracted from the AICTE architect plan. Open the indoor maps above for the exact
            room layout; labels that could not be read confidently are flagged “Needs verification”.
          </p>
        </section>
      )}

      {selected.floorSummary.length === 0 && (
        <section className="detail-section">
          <h3>Floor information</h3>
          <p className="muted">
            No verified floor layout is available for this place in the supplied sources. Indoor details are not
            invented.
          </p>
        </section>
      )}

      <section className="detail-section">
        <h3>Contact</h3>
        {hasContact ? (
          <ul className="info-list">
            {selected.contact.phone && (
              <li>
                <Icon name="phone" size={15} />
                <a href={`tel:${selected.contact.phone.replace(/\s+/g, '')}`}>{selected.contact.phone}</a>
              </li>
            )}
            {selected.contact.website && (
              <li>
                <Icon name="globe" size={15} />
                <a href={selected.contact.website} target="_blank" rel="noreferrer">
                  {selected.contact.website.replace(/^https?:\/\//, '')}
                </a>
              </li>
            )}
            {selected.contact.email && (
              <li>
                <Icon name="info" size={15} />
                <a href={`mailto:${selected.contact.email}`}>{selected.contact.email}</a>
              </li>
            )}
          </ul>
        ) : (
          <p className="muted">Contact information is not available in the supplied sources.</p>
        )}
      </section>

      <section className="detail-section">
        <button type="button" className="data-panel-card data-panel-card--flat" onClick={onOpenData}>
          <span className="data-panel-card__icon">
            <Icon name="info" size={18} />
          </span>
          <span>
            <strong>How this location was mapped</strong>
            <small>Satellite trace confidence, sources and limitations.</small>
          </span>
          <Icon name="chevron-right" size={16} />
        </button>
      </section>

      <p className="panel__footer">Phase 4 · QR wayfinding &amp; indoor maps</p>
    </aside>
  )
}

function kindLabel(kind: string) {
  switch (kind) {
    case 'building':
      return 'Building'
    case 'ground':
      return 'Sports ground'
    case 'parking':
      return 'Parking area'
    case 'gate':
      return 'Campus access'
    default:
      return kind
  }
}
