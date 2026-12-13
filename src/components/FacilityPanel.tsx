import type { CampusFacility, CampusPlace, IndoorData, IndoorRoom } from '../types'
import { Icon, type IconName } from './Icon'

interface FacilityPanelProps {
  facility: CampusFacility
  place: CampusPlace
  indoor: IndoorData | null
  onOpenBuilding: (buildingId: string) => void
  onDirections: (buildingId: string) => void
  onOpenRoom: (room: IndoorRoom) => void
  onOpenIndoor: (floorId?: string) => void
  onBack: () => void
  onClose: () => void
  onOpenData: () => void
}

const positionCopy: Record<
  CampusFacility['positionStatus'],
  { label: string; tone: 'ok' | 'warn'; detail: string }
> = {
  recorded: {
    label: 'Position recorded',
    tone: 'ok',
    detail: 'A verified outdoor-map position is recorded for this facility.',
  },
  'building-level': {
    label: 'Building-level position only',
    tone: 'warn',
    detail:
      'The facility is confirmed to sit inside this building, but the exact floor, room and entrance are not recorded on the outdoor map. No precise marker is invented.',
  },
  unrecorded: {
    label: 'Position not recorded',
    tone: 'warn',
    detail: 'No verified outdoor or indoor position is available. Use the building directory and ask campus staff.',
  },
}

export function FacilityPanel({
  facility,
  place,
  indoor,
  onOpenBuilding,
  onDirections,
  onOpenRoom,
  onOpenIndoor,
  onBack,
  onClose,
  onOpenData,
}: FacilityPanelProps) {
  const position = positionCopy[facility.positionStatus]
  const rooms = facility.roomIds
    .map((roomId) => {
      if (!indoor) return null
      for (const floor of indoor.floors) {
        const room = floor.rooms.find((entry) => entry.id === roomId)
        if (room) return { room, floor }
      }
      return null
    })
    .filter((entry): entry is { room: IndoorRoom; floor: IndoorData['floors'][number] } => Boolean(entry))

  return (
    <aside className="panel panel--right facility-panel" aria-label={`${facility.label} details`}>
      <div className="detail-topbar">
        <button type="button" className="text-btn text-btn--back" onClick={onBack}>
          <Icon name="arrow-left" size={15} />
          All places
        </button>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close facility panel">
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="facility-hero">
        <span className="facility-hero__icon">
          <Icon name={facility.icon as IconName} size={30} />
        </span>
        <div>
          <p className="eyebrow">Facility</p>
          <h2>{facility.label}</h2>
          <p>{place.name}</p>
        </div>
      </div>

      <div className={`facility-position facility-position--${position.tone}`}>
        <span className="facility-position__dot" aria-hidden="true" />
        <div>
          <strong>{position.label}</strong>
          <p>{position.detail}</p>
        </div>
      </div>

      <div className="fact-grid">
        <div className="fact">
          <span>Building</span>
          <strong>{place.shortName}</strong>
        </div>
        <div className="fact">
          <span>Floors recorded</span>
          <strong>{facility.floorIds.length > 0 ? facility.floorIds.length : '—'}</strong>
        </div>
        <div className="fact">
          <span>Rooms linked</span>
          <strong>{facility.roomIds.length}</strong>
        </div>
      </div>

      <div className="detail-actions detail-actions--room">
        <button type="button" className="btn btn--primary" onClick={() => onDirections(facility.buildingId)}>
          <Icon name="compass" size={16} />
          Directions to this building
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => onOpenBuilding(facility.buildingId)}>
          <Icon name="building" size={16} />
          Open building details
        </button>
      </div>

      <section className="detail-section">
        <h3>About this facility</h3>
        <p>{facility.note}</p>
        <p className="fine-print">{facility.verification}</p>
      </section>

      {rooms.length > 0 && (
        <section className="detail-section">
          <div className="section-heading section-heading--tight">
            <h3>Recorded rooms</h3>
            <span className="section-note">AICTE plan</span>
          </div>
          <div className="facility-room-list">
            {rooms.map(({ room, floor }) => (
              <button
                key={room.id}
                type="button"
                className="facility-room"
                onClick={() => onOpenRoom(room)}
              >
                <span className="facility-room__badge" style={{ background: room.color }}>
                  {room.number ?? '·'}
                </span>
                <span className="facility-room__body">
                  <strong>{room.name}</strong>
                  <small>
                    {floor.label} floor · {room.confidence === 'verified' ? 'Verified label' : 'Verify label'}
                    {room.hasPin ? ' · Pin on floor map' : ' · No map pin'}
                  </small>
                </span>
                <Icon name="chevron-right" size={15} />
              </button>
            ))}
          </div>
          {facility.roomIds.some((roomId) => !rooms.some((entry) => entry.room.id === roomId)) && (
            <p className="fine-print">
              Some linked room records are not present in the loaded floor data. Open the building directory to
              check the floor list.
            </p>
          )}
        </section>
      )}

      {facility.floorIds.length > 0 && (
        <section className="detail-section">
          <div className="section-heading section-heading--tight">
            <h3>Floors to check</h3>
            <span className="section-note">Identity only</span>
          </div>
          <div className="tag-row">
            {facility.floorIds.map((floorId) => (
              <button
                key={floorId}
                type="button"
                className="tag tag--soft facility-floor-tag"
                onClick={() => onOpenIndoor(floorId)}
              >
                {floorId[0].toUpperCase() + floorId.slice(1)} floor
              </button>
            ))}
          </div>
          <p className="fine-print">
            Opening a floor shows the room labels and pins. Corridor-level indoor routing is not available, so use
            the printed floor plan, physical signs or campus staff to reach the room.
          </p>
        </section>
      )}

      <section className="detail-section">
        <button type="button" className="data-panel-card data-panel-card--flat" onClick={onOpenData}>
          <span className="data-panel-card__icon">
            <Icon name="info" size={18} />
          </span>
          <span>
            <strong>How facility locations were recorded</strong>
            <small>Source data, verification status and what is still unknown.</small>
          </span>
          <Icon name="chevron-right" size={16} />
        </button>
      </section>

      <p className="panel__footer">Phase 1 · Facility directory</p>
    </aside>
  )
}
