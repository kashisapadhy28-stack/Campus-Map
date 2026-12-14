import type { IndoorData, IndoorFloor, IndoorRoom, QrRecord } from '../types'
import { Icon } from './Icon'
import { QrCard } from './QrCard'

interface RoomPanelProps {
  indoor: IndoorData
  floor: IndoorFloor
  selectedRoom: IndoorRoom | null
  roomQrRecord?: QrRecord | null
  onSelectRoom: (room: IndoorRoom) => void
  onClearRoom: () => void
  onClose: () => void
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
  roomQrRecord,
  onSelectRoom,
  onClearRoom,
  onClose,
  onDirections,
}: RoomPanelProps) {
  if (!selectedRoom) {
    return (
      <aside className="panel panel--right indoor-room-panel" aria-label={`${floor.label} floor rooms`}>
        <div className="panel__top">
          <div>
            <p className="eyebrow">{floor.label} floor</p>
            <h2 className="panel__title">Select a room</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close room panel">
            <Icon name="close" size={18} />
          </button>
        </div>
        <p className="panel__intro">Tap any pinned room on the floor map to view its details and directions.</p>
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
          <Icon name="close" size={16} />
          Close details
        </button>
      </div>

      {roomQrRecord && (
        <section className="detail-section">
          <div className="section-heading section-heading--tight">
            <h3>Room QR plate</h3>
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

      <p className="panel__footer">VPPCOE&amp;VA Campus Wayfinding</p>
    </aside>
  )
}
