import { useEffect } from 'react'
import type { CampusData, IndoorData, NavigationData } from '../types'
import { Icon } from './Icon'

interface DataModalProps {
  open: boolean
  campus: CampusData
  indoor?: IndoorData | null
  navigation?: NavigationData | null
  onClose: () => void
}

export function DataModal({ open, campus, indoor, navigation, onClose }: DataModalProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="data-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal__head">
          <div>
            <p className="eyebrow">Transparency</p>
            <h2 id="data-modal-title">Map data &amp; sources</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close map data dialog">
            <Icon name="close" size={19} />
          </button>
        </div>

        <div className="modal__body">
          <p className="modal__lede">{campus.dataConfidence.note}</p>

          <h3>Source files</h3>
          <ul className="source-list">
            {campus.sources.map((source) => (
              <li key={source.id}>
                <span className="source-list__icon">
                  <Icon name="layers" size={16} />
                </span>
                <span>
                  <strong>{source.label}</strong>
                  <small>{source.detail}</small>
                  <span className="source-list__use">{source.use}</span>
                </span>
              </li>
            ))}
          </ul>

          <h3>What the badges mean</h3>
          <ul className="confidence-key">
            <li>
              <span className="confidence confidence--verified">
                <span className="confidence__dot" aria-hidden="true" />
                Satellite label
              </span>
              <span>Name or location confirmed in the supplied satellite screenshot.</span>
            </li>
            <li>
              <span className="confidence confidence--partial">
                <span className="confidence__dot" aria-hidden="true" />
                Partial / verify
              </span>
              <span>Present in imagery, but the full name or function is not confirmed.</span>
            </li>
            <li>
              <span className="confidence confidence--indicative">
                <span className="confidence__dot" aria-hidden="true" />
                Indicative position
              </span>
              <span>Parking footprint is indicative and should be verified on site.</span>
            </li>
          </ul>

          {indoor && (
            <>
              <h3>Indoor floor maps</h3>
              <p>
                The seven indoor floor plans are cropped directly from <strong>{indoor.source.document}</strong>{' '}
                (approval {indoor.source.approval}, completion plan dated {indoor.source.completionPlan}). Walls,
                corridors, stairs and room boundaries are not redrawn, so their positions stay true to the source
                scan. Round markers are label-anchored hotspots for {indoor.buildingName} rooms.
              </p>
              <ul className="confidence-key">
                <li>
                  <span className="confidence confidence--verified">
                    <span className="confidence__dot" aria-hidden="true" />
                    Verified label
                  </span>
                  <span>Room number/name matches the AICTE area statement and/or a clearly printed plan label.</span>
                </li>
                <li>
                  <span className="confidence confidence--partial">
                    <span className="confidence__dot" aria-hidden="true" />
                    Needs verification
                  </span>
                  <span>The room is listed in the AICTE plan, but its label or exact position is partly unclear.</span>
                </li>
              </ul>
              <div className="modal__callout">
                <Icon name="warning" size={18} />
                <p>
                  The source is a scanned architect drawing. Some room labels are degraded, and a few numbers are
                  inferred from the area statement. Every floor lists its open questions in the right-hand panel.
                  Confirm these rooms on site before using the information for signage or emergency planning.
                </p>
              </div>
            </>
          )}

          {navigation && (
            <>
              <h3>Smart search &amp; routing</h3>
              <p>
                Search covers building names, departments, facilities, room numbers and room names. Room results
                show their building and floor. Directions use a walkable network built only from path centerlines,
                building entrances and the internal road loop already drawn on the approved outdoor map — no new
                shortcuts or building pass-throughs were added.
              </p>
              <ul className="confidence-key">
                <li>
                  <span className="confidence confidence--verified">
                    <span className="confidence__dot" aria-hidden="true" />
                    Verified walkable segment
                  </span>
                  <span>A path or entrance drawn on the approved outdoor map and used by default.</span>
                </li>
                <li>
                  <span className="confidence confidence--partial">
                    <span className="confidence__dot" aria-hidden="true" />
                    Indicative segment
                  </span>
                  <span>
                    The internal campus loop road and west-parking access are drawn but not verified for pedestrian
                    use. They are only used when you enable indicative segments.
                  </span>
                </li>
              </ul>
              <div className="modal__callout">
                <Icon name="warning" size={18} />
                <p>
                  Indoor routing is not available yet. The AICTE floor scans do not provide a verified corridor,
                  door, staircase and lift graph, and room pins are label anchors rather than walkable positions.
                  The data schema and routing engine already support indoor edges; they stay disabled until the
                  missing connectivity is surveyed.
                </p>
              </div>
              <p className="muted">
                Routes stop at {navigation.indoor.status === 'unavailable' ? 'the building entrance' : 'the last verified node'}.
                Walking distance and time are not calculated because the outdoor map is not to scale.
              </p>
            </>
          )}

          <h3>Important</h3>
          <div className="modal__callout">
            <Icon name="warning" size={18} />
            <p>
              The outdoor geometry is a stylised trace of a 1600 × 781 satellite screenshot. It is not a survey,
              CAD drawing or navigation-grade dataset. Do not use it for construction, signage fabrication or
              emergency planning without an on-site survey.
            </p>
          </div>

          <h3>Next phase</h3>
          <p className="muted">
            Phase 3 delivers smart search, outdoor route visualisation and the indoor routing foundation. QR
            identification and voice navigation are not part of this release and have not been started.
          </p>
        </div>

        <div className="modal__foot">
          <span>{campus.plusCode}</span>
          <button type="button" className="btn btn--primary" onClick={onClose}>
            Back to map
          </button>
        </div>
      </div>
    </div>
  )
}
