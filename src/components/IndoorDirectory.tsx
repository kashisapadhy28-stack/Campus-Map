import { useMemo } from 'react'
import type { IndoorData, IndoorFloor, IndoorRoom, QrRecord } from '../types'
import { Icon } from './Icon'
import { QrCard } from './QrCard'

interface IndoorDirectoryProps {
  indoor: IndoorData
  floor: IndoorFloor
  qrRecord?: QrRecord | null
  query: string
  onQueryChange: (value: string) => void
  onFloorChange: (floorId: string) => void
  selectedRoomId: string | null
  onSelectRoom: (room: IndoorRoom) => void
  onClose: () => void
  onOpenData: () => void
}

export function IndoorDirectory({
  indoor,
  floor,
  qrRecord,
  query,
  onQueryChange,
  onFloorChange,
  selectedRoomId,
  onSelectRoom,
  onClose,
  onOpenData,
}: IndoorDirectoryProps) {
  const rooms = useMemo(() => indoor.floors.flatMap((entry) => entry.rooms), [indoor])

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const searching = terms.length > 0

  const results = useMemo(() => {
    if (!searching) return floor.rooms
    return rooms.filter((room) => {
      const haystack = [
        room.number ?? '',
        room.name,
        room.categoryLabel,
        room.area ?? '',
        room.note ?? '',
      ]
        .join(' ')
        .toLowerCase()
      return terms.every((term) => haystack.includes(term))
    })
  }, [rooms, floor.rooms, searching, terms])

  const grouped = useMemo(() => {
    if (!searching) return null
    const map = new Map<string, IndoorRoom[]>()
    for (const room of results) {
      const floorId = room.id.split('-')[0]
      const bucket = map.get(floorId) ?? []
      bucket.push(room)
      map.set(floorId, bucket)
    }
    return map
  }, [results, searching])

  const verified = floor.rooms.filter((room) => room.confidence === 'verified').length
  const flagged = floor.rooms.filter((room) => room.confidence !== 'verified').length

  return (
    <aside className="panel panel--left indoor-directory" aria-label="Indoor room directory">
      <div className="panel__top">
        <div>
          <p className="eyebrow">Main academic block · Indoor</p>
          <h2 className="panel__title">Find a room</h2>
        </div>
        <button type="button" className="icon-btn panel__close" onClick={onClose} aria-label="Close room directory">
          <Icon name="close" size={18} />
        </button>
      </div>

      <label className="search-field">
        <Icon name="search" size={18} />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search room number or name…"
          aria-label="Search rooms by number, name or category across all floors"
        />
        {query.length > 0 && (
          <button
            type="button"
            className="search-field__clear"
            onClick={() => onQueryChange('')}
            aria-label="Clear room search"
          >
            <Icon name="close" size={15} />
          </button>
        )}
      </label>

      {!searching && (
        <>
          <div className="floor-strip" role="group" aria-label="Floor">
            {indoor.floors.map((entry) => (
              <button
                key={entry.id}
                type="button"
                aria-pressed={entry.id === floor.id}
                className={`floor-chip${entry.id === floor.id ? ' is-active' : ''}`}
                onClick={() => onFloorChange(entry.id)}
              >
                <span>{entry.shortLabel}</span>
                <small>{entry.label}</small>
              </button>
            ))}
          </div>

          <div className="indoor-summary">
            <div>
              <strong>{floor.roomCount}</strong>
              <span>rooms listed</span>
            </div>
            <div>
              <strong>{verified}</strong>
              <span>verified labels</span>
            </div>
            <div>
              <strong>{flagged}</strong>
              <span>need verification</span>
            </div>
          </div>
        </>
      )}

      <section className="panel-section" aria-live="polite">
        <div className="section-heading">
          <h3>
            {searching
              ? `${results.length} ${results.length === 1 ? 'match' : 'matches'}`
              : `${floor.label} floor · ${results.length} rooms`}
          </h3>
          {searching && (
            <button type="button" className="text-btn" onClick={() => onQueryChange('')}>
              Clear
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <div className="empty-state">
            <Icon name="search" size={22} />
            <p>No rooms match “{query}”.</p>
            <small>Try a room number such as 211, or a name such as “seminar”, “library” or “lab”.</small>
          </div>
        ) : searching && grouped ? (
          indoor.floors
            .filter((entry) => grouped.has(entry.id))
            .map((entry) => (
              <div key={entry.id} className="room-group">
                <button
                  type="button"
                  className="room-group__head"
                  onClick={() => onFloorChange(entry.id)}
                >
                  <span>{entry.label} floor</span>
                  <small>{grouped.get(entry.id)?.length} rooms</small>
                </button>
                <RoomList
                  rooms={grouped.get(entry.id) ?? []}
                  selectedRoomId={selectedRoomId}
                  onSelectRoom={onSelectRoom}
                />
              </div>
            ))
        ) : (
          <RoomList
            rooms={results}
            selectedRoomId={selectedRoomId}
            onSelectRoom={onSelectRoom}
          />
        )}
      </section>

      {qrRecord && (
        <section className="panel-section">
          <div className="section-heading section-heading--tight">
            <h3>Floor QR board</h3>
            <span className="section-note">Phase 4</span>
          </div>
          <QrCard record={qrRecord} context={`${floor.label} floor lobby · A3`} compact />
        </section>
      )}

      <button type="button" className="data-panel-card" onClick={onOpenData}>
        <span className="data-panel-card__icon">
          <Icon name="layers" size={19} />
        </span>
        <span>
          <strong>Floor-plan sources</strong>
          <small>Cropped from the AICTE architect plan · uncertain labels flagged</small>
        </span>
        <Icon name="chevron-right" size={16} />
      </button>

      <p className="panel__footer">Phase 4 · QR wayfinding &amp; indoor maps</p>
    </aside>
  )
}

function RoomList({
  rooms,
  selectedRoomId,
  onSelectRoom,
}: {
  rooms: IndoorRoom[]
  selectedRoomId: string | null
  onSelectRoom: (room: IndoorRoom) => void
}) {
  const sorted = useMemo(
    () =>
      [...rooms].sort((a, b) => {
        if (a.number && b.number && a.number !== b.number) {
          return a.number.localeCompare(b.number, undefined, { numeric: true })
        }
        if (a.number && !b.number) return -1
        if (!a.number && b.number) return 1
        return a.name.localeCompare(b.name)
      }),
    [rooms],
  )

  return (
    <div className="result-list room-list">
      {sorted.map((room) => (
        <button
          key={room.id}
          type="button"
          className={`room-row${room.id === selectedRoomId ? ' is-active' : ''}`}
          onClick={() => onSelectRoom(room)}
        >
          <span className="room-row__tag" style={{ background: room.color }}>
            {room.number ?? '·'}
          </span>
          <span className="room-row__body">
            <span className="room-row__name">{room.name}</span>
            <span className="room-row__meta">
              {room.categoryLabel}
              {room.area ? ` · ${room.area}` : ''}
              {room.confidence !== 'verified' && <em> · verify</em>}
            </span>
          </span>
          <Icon name="chevron-right" size={15} />
        </button>
      ))}
    </div>
  )
}
