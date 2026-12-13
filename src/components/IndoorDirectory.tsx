import { useMemo, useState } from 'react'
import type { IndoorData, IndoorFloor, IndoorRoom, QrRecord } from '../types'
import { Icon } from './Icon'
import { QrCard } from './QrCard'

const CATEGORY_ORDER = [
  'Classroom',
  'Laboratory',
  'Tutorial room',
  'Workshop',
  'Studio / hall',
  'Office',
  'Faculty room',
  'Library',
  'Amenity',
  'Utility',
  'Circulation',
  'Administration',
  'Other',
]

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
  const roomFloor = useMemo(() => {
    const map = new Map<string, string>()
    for (const entry of indoor.floors) {
      for (const room of entry.rooms) map.set(room.id, entry.id)
    }
    return map
  }, [indoor.floors])

  const [category, setCategory] = useState('all')
  const [unpinnedOnly, setUnpinnedOnly] = useState(false)

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const searching = terms.length > 0
  const scope = useMemo(
    () => (searching ? rooms : floor.rooms),
    [searching, rooms, floor.rooms],
  )

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const room of scope) {
      counts.set(room.categoryLabel, (counts.get(room.categoryLabel) ?? 0) + 1)
    }
    return counts
  }, [scope])

  const categories = CATEGORY_ORDER.filter((label) => categoryCounts.has(label))

  const results = scope.filter((room) => {
    if (category !== 'all' && room.categoryLabel !== category) return false
    if (unpinnedOnly && room.hasPin) return false
    if (!searching) return true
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

  const filtered = category !== 'all' || unpinnedOnly

  const grouped = useMemo(() => {
    if (!searching) return null
    const map = new Map<string, IndoorRoom[]>()
    for (const room of results) {
      const floorId = roomFloor.get(room.id)
      if (!floorId) continue
      const bucket = map.get(floorId) ?? []
      bucket.push(room)
      map.set(floorId, bucket)
    }
    return map
  }, [results, searching, roomFloor])

  const flagged = floor.rooms.filter((room) => room.confidence !== 'verified').length
  const unpinned = floor.rooms.filter((room) => !room.hasPin).length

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

      <div className="indoor-limit-note" role="note">
        <Icon name="info" size={15} />
        <span>
          <strong>Identification only.</strong> Corridor, stair, lift and step-free routes are not recorded on
          this plan, so no indoor directions are given.
        </span>
      </div>

      <div className="room-filters">
        <div className="room-filters__chips" role="group" aria-label="Filter rooms by type">
          <button
            type="button"
            className={`chip chip--tiny${category === 'all' ? ' is-active' : ''}`}
            aria-pressed={category === 'all'}
            onClick={() => setCategory('all')}
          >
            All <em>{scope.length}</em>
          </button>
          {categories.map((label) => (
            <button
              key={label}
              type="button"
              className={`chip chip--tiny${category === label ? ' is-active' : ''}`}
              aria-pressed={category === label}
              onClick={() => setCategory(category === label ? 'all' : label)}
            >
              {label} <em>{categoryCounts.get(label)}</em>
            </button>
          ))}
        </div>
        <button
          type="button"
          className={`room-filter-toggle${unpinnedOnly ? ' is-active' : ''}`}
          aria-pressed={unpinnedOnly}
          onClick={() => setUnpinnedOnly((value) => !value)}
          title="Show only rooms with no marker on the scanned floor plan"
        >
          <Icon name="warning" size={13} />
          No map pin · {scope.filter((room) => !room.hasPin).length}
        </button>
      </div>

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
                title={`${entry.label} floor · ${entry.pinnedCount} of ${entry.roomCount} rooms have a map pin`}
              >
                <span>{entry.shortLabel}</span>
                <small>{entry.pinnedCount}/{entry.roomCount}</small>
              </button>
            ))}
          </div>

          <div className="indoor-summary indoor-summary--four">
            <div>
              <strong>{floor.roomCount}</strong>
              <span>rooms listed</span>
            </div>
            <div>
              <strong>{floor.pinnedCount}</strong>
              <span>with a map pin</span>
            </div>
            <div>
              <strong>{unpinned}</strong>
              <span>no map pin</span>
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
          {(searching || filtered) && (
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                onQueryChange('')
                setCategory('all')
                setUnpinnedOnly(false)
              }}
            >
              Clear filters
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <div className="empty-state">
            <Icon name="search" size={22} />
            <p>
              {searching
                ? `No rooms match “${query}”${filtered ? ' with the current filters' : ''}.`
                : 'No rooms match the current filters.'}
            </p>
            <small>
              Try a room number such as 211, or a name such as “seminar”, “library” or “lab”.
            </small>
            {filtered && (
              <button
                type="button"
                className="btn btn--ghost btn--small"
                onClick={() => {
                  setCategory('all')
                  setUnpinnedOnly(false)
                }}
              >
                Clear filters
              </button>
            )}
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
              {!room.hasPin && <em> · no pin</em>}
              {room.confidence !== 'verified' && <em> · verify</em>}
            </span>
          </span>
          <Icon name="chevron-right" size={15} />
        </button>
      ))}
    </div>
  )
}
