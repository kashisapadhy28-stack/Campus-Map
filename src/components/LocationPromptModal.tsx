import { useEffect, useState } from 'react'
import type { CampusPlace, IndoorFloor, NavigationData, UserLocation } from '../types'
import { Icon } from './Icon'

interface LocationPromptModalProps {
  open: boolean
  minimal?: boolean
  places: CampusPlace[]
  floors?: IndoorFloor[]
  indoorOpen?: boolean
  activeFloorId?: string
  navigation: NavigationData | null
  currentLocation: UserLocation | null
  onSelectLocation: (location: UserLocation) => void
  onSelectFloor?: (floorId: string) => void
  onClearLocation?: () => void
  onClose: () => void
}

function resolvePlaceCoords(place: CampusPlace, navigation: NavigationData | null) {
  const nodeIds = navigation?.placeNodes[place.id] ?? []
  const node = nodeIds.length > 0 ? navigation?.nodes.find((entry) => entry.id === nodeIds[0]) : null
  if (node) return { x: node.x, y: node.y }
  return {
    x: place.map.labelX ?? 795,
    y: place.map.labelY ?? 430,
  }
}

export function LocationPromptModal({
  open,
  minimal = false,
  places,
  floors = [],
  indoorOpen = false,
  activeFloorId,
  navigation,
  currentLocation,
  onSelectLocation,
  onSelectFloor,
  onClearLocation,
  onClose,
}: LocationPromptModalProps) {
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'requesting' | 'ready' | 'error'>('idle')
  const [gpsMessage, setGpsMessage] = useState<string | null>(null)
  const [gpsCoords, setGpsCoords] = useState<UserLocation['coords'] | undefined>(
    currentLocation?.coords,
  )

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const pickCampusSpot = (
    place: CampusPlace,
    source: UserLocation['source'] = gpsCoords ? 'gps' : 'campus-spot',
    coordsOverride?: UserLocation['coords'],
  ) => {
    const { x, y } = resolvePlaceCoords(place, navigation)
    onSelectLocation({
      placeId: place.id,
      label: place.shortName,
      x,
      y,
      source,
      coords: coordsOverride ?? gpsCoords,
    })
    onClose()
  }

  const requestGps = () => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setGpsStatus('error')
      setGpsMessage(
        minimal
          ? 'Live browser GPS requires HTTPS (or localhost). Tap × to use the campus map.'
          : 'Live browser GPS requires HTTPS (or localhost). Pick your campus spot or floor (G–6) below.',
      )
      return
    }
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGpsStatus('error')
      setGpsMessage(
        minimal
          ? 'Browser geolocation is unavailable here.'
          : 'Browser geolocation is unavailable here. Pick your campus spot below instead.',
      )
      return
    }
    setGpsStatus('requesting')
    setGpsMessage('Requesting browser GPS permission…')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: Math.round(position.coords.accuracy),
        }
        setGpsCoords(coords)
        setGpsStatus('ready')
        setGpsMessage(
          minimal
            ? `Location shared (±${coords.accuracy} m).`
            : `GPS active (${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}, ±${coords.accuracy} m). Confirm your campus spot below to drop the pin accurately on this stylised map.`,
        )
        const defaultPlace =
          places.find((entry) => entry.id === (currentLocation?.placeId ?? 'main-gate')) ?? places[0]
        if (defaultPlace) {
          const { x, y } = resolvePlaceCoords(defaultPlace, navigation)
          onSelectLocation({
            placeId: defaultPlace.id,
            label: defaultPlace.shortName,
            x,
            y,
            source: 'gps',
            coords,
          })
        }
        if (minimal) onClose()
      },
      (err) => {
        setGpsStatus('error')
        setGpsMessage(
          err.code === err.PERMISSION_DENIED
            ? minimal
              ? 'Location permission was declined.'
              : 'Location permission was declined. Pick where you are on campus below.'
            : minimal
              ? 'Could not read GPS signal right now.'
              : 'Could not read GPS signal right now. Pick your campus spot below.',
        )
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
    )
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal modal--location"
        role="dialog"
        aria-modal="true"
        aria-labelledby="loc-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal__head">
          <div className="loc-head-brand">
            <svg className="loc-head-pin" viewBox="0 0 64 78" aria-hidden="true">
              <ellipse cx="32" cy="70" rx="22" ry="5.5" fill="none" stroke="#e11d1d" strokeWidth="3" />
              <path
                d="M32 4C18.2 4 7 15.2 7 29c0 17.5 25 39 25 39s25-21.5 25-39C57 15.2 45.8 4 32 4Z"
                fill="#ef2323"
                stroke="#b91c1c"
                strokeWidth="2.5"
              />
              <circle cx="32" cy="28" r="10.5" fill="#ffffff" />
            </svg>
            <div>
              <p className="eyebrow">Your location</p>
              <h2 id="loc-modal-title">Share where you are on campus</h2>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close location dialog">
            <Icon name="close" size={19} />
          </button>
        </div>

        <div className="modal__body">
          <p className="loc-lede">
            Allow GPS location sharing or choose your current campus landmark. Your red pin appears on the map and
            sets your starting <strong>Source</strong> for Outdoor and Indoor directions.
          </p>

          <div className="loc-gps-box">
            <button
              type="button"
              className="btn btn--primary"
              onClick={requestGps}
              disabled={gpsStatus === 'requesting'}
            >
              <Icon name="locate" size={16} />
              {gpsStatus === 'requesting' ? 'Requesting GPS…' : 'Share my browser location'}
            </button>
            {gpsMessage && (
              <p className={`loc-gps-note${gpsStatus === 'error' ? ' is-warn' : ''}`}>{gpsMessage}</p>
            )}
          </div>

          {!minimal && (
            <>
              <div className="loc-spots">
                <span className="loc-spots__label">Or pick your current campus spot directly</span>
                <div className="loc-spots__grid">
                  {places.map((place) => {
                    const active = !indoorOpen && currentLocation?.placeId === place.id
                    return (
                      <button
                        key={place.id}
                        type="button"
                        className={`loc-spot-btn${active ? ' is-active' : ''}`}
                        onClick={() => pickCampusSpot(place)}
                      >
                        <span className={`abbr-badge abbr-badge--${place.category}`}>{place.abbr}</span>
                        <span>
                          <strong>{place.shortName}</strong>
                          <small>{place.name}</small>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {floors.length > 0 && onSelectFloor && (
                <div className="loc-floors">
                  <span className="loc-spots__label">Or inside Main Academic Block · select your floor</span>
                  <div className="loc-floors__strip" role="group" aria-label="Select current floor">
                    {floors.map((entry) => {
                      const active = indoorOpen && activeFloorId === entry.id
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          className={`loc-floor-btn${active ? ' is-active' : ''}`}
                          aria-pressed={active}
                          onClick={() => {
                            onSelectFloor(entry.id)
                            onClose()
                          }}
                        >
                          <strong>{entry.shortLabel}</strong>
                          <small>{entry.label}</small>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {!minimal && (
          <div className="modal__foot">
            <span className="loc-foot-note">
              Stylised map (not geo-calibrated); campus spot sets the exact pin &amp; route source.
            </span>
            <div className="loc-foot-actions">
              {currentLocation && onClearLocation && (
                <button
                  type="button"
                  className="btn btn--ghost btn--small"
                  onClick={() => {
                    onClearLocation()
                    onClose()
                  }}
                >
                  Hide my pin
                </button>
              )}
              <button type="button" className="btn btn--ghost btn--small" onClick={onClose}>
                {currentLocation ? 'Done' : 'Skip for now'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
