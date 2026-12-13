import type { IndoorData, IndoorFloor, IndoorRoom, QrRecord } from '../types'
import { Icon } from './Icon'
import { QrCard } from './QrCard'

interface RoomPanelProps {
  indoor: IndoorData
  floor: IndoorFloor
  selectedRoom: IndoorRoom | null
  floorQrRecord?: QrRecord | null
  roomQrRecord?: QrRecord | null
  onSelectRoom: (room: IndoorRoom) => void
  onClearRoom: () => void
  onFloorChange: (floorId: string) => void
  onClose: () => void
  onExit: () => void
  onOpenData: () => void
  onDirections: (room: IndoorRoom) => void
}

const confidenceMeta: Record<
  IndoorRoom['confidence'],
  { label: string; title: string }
> = {
  verified: {
    label: 'Verified label',
    title: 'Room number/name read from the AICTE area statement and/or the printed floor-plan label.',
  },
  partial: {
    label: 'Needs verification',
    title: 'The room is listed in the AICTE plan, but its label or exact position is partly unclear on the scan.',
  },
  unverified: {
    label: 'Unverified',
    title: 'The room could not be confirmed from the readable labels.',
  },
}

export function RoomPanel({
  indoor,
  floor,
  selectedRoom,
  floorQrRecord,
  roomQrRecord,
  onSelectRoom,
  onClearRoom,
  onFloorChange,
  onClose,
  onExit,
  onOpenData,
  onDirections,
}: RoomPanelProps) {
  const floors = indoor.floors

  if (!selectedRoom) {
    const verified = floor.rooms.filter((room) => room.confidence === 'verified').length
    const pinned = floor.rooms.filter((room) => room.hasPin).length
    const unpinnedRooms = floor.rooms.filter((room) => !room.hasPin)
    const categoryCounts = new Map<string, number>()
    for (const room of floor.rooms) {
      categoryCounts.set(room.categoryLabel, (categoryCounts.get(room.categoryLabel) ?? 0) + 1)
    }
    const byCategory = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1])

    return (
      <aside className="panel panel--right indoor-room-panel" aria-label={`${floor.label} floor details`}>
        <div className="panel__top">
          <div>
            <p className="eyebrow">Floor overview</p>
            <h2 className="panel__title">{floor.label} floor</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close floor panel">
            <Icon name="close" size={18} />
          </button>
        </div>

        <p className="panel__intro">{floor.note}</p>

        <div className="indoor-summary indoor-summary--four indoor-summary--panel">
          <div>
            <strong>{floor.roomCount}</strong>
            <span>rooms</span>
          </div>
          <div>
            <strong>{pinned}</strong>
            <span>mapped pins</span>
          </div>
          <div>
            <strong>{floor.roomCount - pinned}</strong>
            <span>no pin</span>
          </div>
          <div>
            <strong>{verified}</strong>
            <span>verified</span>
          </div>
        </div>

        <section className="detail-section">
          <div className="section-heading section-heading--tight">
            <h3>Floors in this building</h3>
            <span className="section-note">AICTE plan</span>
          </div>
          <div className="floor-mini-list">
            {floors.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={`floor-mini${entry.id === floor.id ? ' is-active' : ''}`}
                onClick={() => onFloorChange(entry.id)}
                aria-pressed={entry.id === floor.id}
              >
                <span className="floor-mini__badge">{entry.shortLabel}</span>
                <span className="floor-mini__body">
                  <strong>{entry.label} floor</strong>
                  <small>{entry.roomCount} rooms · {entry.pinnedCount} pins</small>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="detail-section">
          <h3>Room mix</h3>
          <div className="tag-row">
            {byCategory.map(([label, count]) => (
              <span key={label} className="tag tag--soft">
                {label} <strong>{count}</strong>
              </span>
            ))}
          </div>
        </section>

        <section className="detail-section">
          <div className="section-heading section-heading--tight">
            <h3>Needs verification</h3>
            <span className="section-note">Read me</span>
          </div>
          {floor.needsVerification.length > 0 ? (
            <ul className="verify-list">
              {floor.needsVerification.map((note) => (
                <li key={note}>
                  <Icon name="warning" size={14} />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No open questions recorded for this floor.</p>
          )}
        </section>

        <section className="detail-section">
          <div className="section-heading section-heading--tight">
            <h3>Not placed on the plan</h3>
            <span className="section-note">{unpinnedRooms.length} rooms</span>
          </div>
          {unpinnedRooms.length > 0 ? (
            <>
              <p className="fine-print">
                These rooms are listed in the AICTE area statement, but no reliable label position was found on
                the scanned sheet. No marker is invented; use the printed plan labels on site.
              </p>
              <div className="room-pick-grid">
                {unpinnedRooms.map((room) => (
                  <button
                    key={room.id}
                    type="button"
                    className="room-pick room-pick--unpinned"
                    onClick={() => onSelectRoom(room)}
                    title={`${room.name} · no map pin`}
                  >
                    <span className="room-pick__dot" style={{ background: room.color }} />
                    <span>{room.number ?? room.name}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="muted">Every room on this floor has a marker from the scanned plan.</p>
          )}
        </section>

        <section className="detail-section">
          <h3>What this floor map can and cannot do</h3>
          <ul className="info-list">
            <li>
              <Icon name="check" size={15} />
              <span>Identifies room numbers, names and pin positions read from the AICTE plan.</span>
            </li>
            <li>
              <Icon name="warning" size={15} />
              <span>
                Corridor, door, stair and lift routes are not recorded, so no turn-by-turn indoor directions
                are given.
              </span>
            </li>
            <li>
              <Icon name="warning" size={15} />
              <span>
                Step-free, accessible and emergency routes have not been surveyed. Ask at reception for
                assistance.
              </span>
            </li>
          </ul>
        </section>

        <section className="detail-section">
          <h3>Quick room picks</h3>
          <div className="room-pick-grid">
            {floor.rooms.slice(0, 6).map((room) => (
              <button
                key={room.id}
                type="button"
                className="room-pick"
                onClick={() => onSelectRoom(room)}
              >
                <span className="room-pick__dot" style={{ background: room.color }} />
                <span>{room.number ?? room.name}</span>
              </button>
            ))}
          </div>
        </section>

        {floorQrRecord && (
          <section className="detail-section">
            <div className="section-heading section-heading--tight">
              <h3>Floor QR board</h3>
              <span className="section-note">Phase 4</span>
            </div>
            <p className="qr-panel-lede">
              Mount this code in the floor lobby or stair landing. It reopens this floor directory and the room
              search from any phone.
            </p>
            <QrCard record={floorQrRecord} context="Floor lobby board · A3" compact />
          </section>
        )}

        <section className="detail-section">
          <button type="button" className="data-panel-card data-panel-card--flat" onClick={onExit}>
            <span className="data-panel-card__icon">
              <Icon name="compass" size={18} />
            </span>
            <span>
              <strong>Back to the outdoor campus map</strong>
              <small>Return to buildings, facilities and campus search.</small>
            </span>
            <Icon name="chevron-right" size={16} />
          </button>
          <button type="button" className="data-panel-card data-panel-card--flat" onClick={onOpenData}>
            <span className="data-panel-card__icon">
              <Icon name="info" size={18} />
            </span>
            <span>
              <strong>How the floor plans were made</strong>
              <small>Source scan, cropping method and known limitations.</small>
            </span>
            <Icon name="chevron-right" size={16} />
          </button>
        </section>

        <p className="panel__footer">Phase 4 · QR wayfinding &amp; indoor maps</p>
      </aside>
    )
  }

  const meta = confidenceMeta[selectedRoom.confidence]
  const siblings = floor.rooms
    .filter((room) => room.id !== selectedRoom.id && room.category === selectedRoom.category)
    .slice(0, 4)

  return (
    <aside className="panel panel--right indoor-room-panel" aria-label={`${selectedRoom.name} details`}>
      <div className="detail-topbar">
        <button type="button" className="text-btn text-btn--back" onClick={onClearRoom}>
          <Icon name="arrow-left" size={15} />
          {floor.label} floor rooms
        </button>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close room panel">
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="room-hero">
        <div className="room-hero__number" style={{ borderColor: selectedRoom.color }}>
          <span style={{ color: selectedRoom.color }}>{selectedRoom.number ?? '·'}</span>
          <small>Room</small>
        </div>
        <div className="room-hero__body">
          <span className="room-hero__floor">
            <span className="room-hero__dot" style={{ background: selectedRoom.color }} />
            {floor.label} floor · {selectedRoom.categoryLabel}
          </span>
          <h2>{selectedRoom.name}</h2>
        </div>
      </div>

      <div className="detail-meta-row">
        <span
          className={`confidence confidence--${selectedRoom.confidence === 'verified' ? 'verified' : 'partial'}`}
          title={meta.title}
        >
          <span className="confidence__dot" aria-hidden="true" />
          {meta.label}
        </span>
        {selectedRoom.hasPin ? (
          <span className="kind-label">Pinned on floor plan</span>
        ) : (
          <span className="kind-label">Position not pinned</span>
        )}
      </div>

      <div className="fact-grid">
        <div className="fact">
          <span>Floor</span>
          <strong>{floor.label}</strong>
        </div>
        <div className="fact">
          <span>Room number</span>
          <strong>{selectedRoom.number ?? '—'}</strong>
        </div>
        <div className="fact">
          <span>Area</span>
          <strong>{selectedRoom.area ?? '—'}</strong>
        </div>
      </div>

      <div className="detail-actions detail-actions--room">
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => onDirections(selectedRoom)}
        >
          <Icon name="compass" size={16} />
          {selectedRoom.hasPin ? 'Directions to this room' : 'Directions to the building'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onClearRoom}>
          <Icon name="layers" size={16} />
          Floor overview
        </button>
      </div>

      {roomQrRecord && (
        <section className="detail-section">
          <div className="section-heading section-heading--tight">
            <h3>Room QR plate</h3>
            <span className="section-note">Phase 4</span>
          </div>
          <p className="qr-panel-lede">
            {selectedRoom.hasPin
              ? 'Mount this plate beside the door. Scanning highlights this room pin on the floor map.'
              : 'This room has no verified map pin. The plate opens the directory record only — use the printed plan labels on site.'}
          </p>
          <QrCard
            record={roomQrRecord}
            context={selectedRoom.hasPin ? 'Room plate · 150 × 100 mm' : 'Directory-only plate'}
            compact
          />
        </section>
      )}

      <section className="detail-section">
        <h3>About this room</h3>
        <p>
          {selectedRoom.name} is listed on the {floor.label.toLowerCase()} floor of the main academic block in the
          AICTE architect plan.
          {selectedRoom.area ? ` The plan records an area of ${selectedRoom.area}.` : ''}
        </p>
        {selectedRoom.note && <p className="fine-print">{selectedRoom.note}</p>}
        {!selectedRoom.hasPin && (
          <p className="fine-print">
            The room appears in the AICTE room tables, but its printed label could not be located reliably on the
            scanned plan, so no map marker is shown. Use the floor directory and the printed plan labels on site.
          </p>
        )}
      </section>

      <section className="detail-section">
        <h3>Source</h3>
        <ul className="info-list">
          <li>
            <Icon name="layers" size={15} />
            <span>
              {indoor.source.document} · sheet {floor.sourcePage} · approval {indoor.source.approval}
            </span>
          </li>
          <li>
            <Icon name="info" size={15} />
            <span>{meta.title}</span>
          </li>
        </ul>
      </section>

      {siblings.length > 0 && (
        <section className="detail-section">
          <h3>Other {selectedRoom.categoryLabel.toLowerCase()} rooms on this floor</h3>
          <div className="room-pick-grid">
            {siblings.map((room) => (
              <button
                key={room.id}
                type="button"
                className="room-pick"
                onClick={() => onSelectRoom(room)}
              >
                <span className="room-pick__dot" style={{ background: room.color }} />
                <span>{room.number ?? room.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <p className="panel__footer">Phase 4 · QR wayfinding &amp; indoor maps</p>
    </aside>
  )
}
