import { useMemo, useState } from 'react'
import type { QrRecord, QrRegistry } from '../types'
import { publicUrl } from '../hooks/useCampusData'
import { Icon } from './Icon'
import { QrImage } from './QrCard'
import '../styles/qr-admin.css'

interface QrRegistryPageProps {
  registry: QrRegistry | null
  loading: boolean
  error: string | null
  onRetry: () => void
}

const kindOrder: Record<QrRecord['kind'], number> = {
  campus: 0,
  building: 1,
  floor: 2,
  room: 3,
}

const kindLabel: Record<QrRecord['kind'], string> = {
  campus: 'Visitor',
  building: 'Building',
  floor: 'Floor',
  room: 'Room',
}

const statusLabel: Record<QrRecord['status'], string> = {
  verified: 'Verified',
  partial: 'Needs verification',
  indicative: 'Indicative',
  unverified: 'Unverified',
}

export function QrRegistryPage({ registry, loading, error, onRetry }: QrRegistryPageProps) {
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<'all' | QrRecord['kind']>('all')
  const [status, setStatus] = useState<'all' | 'verified' | 'marked'>('all')
  const [visible, setVisible] = useState(30)

  const filtersActive = query.trim().length > 0 || kind !== 'all' || status !== 'all'

  const filtered = useMemo(() => {
    if (!registry) return []
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return registry.records
      .filter((record) => (kind === 'all' ? true : record.kind === kind))
      .filter((record) =>
        status === 'all' ? true : status === 'verified' ? record.status === 'verified' : record.status !== 'verified',
      )
      .filter((record) => {
        if (terms.length === 0) return true
        const haystack = [
          record.label,
          record.shortLabel,
          record.subtitle,
          record.targetId,
          record.path,
          record.number ?? '',
          record.name ?? '',
          record.floorLabel ?? '',
          record.verification,
          ...(record.tags ?? []),
        ]
          .join(' ')
          .toLowerCase()
        return terms.every((term) => haystack.includes(term))
      })
      .sort((a, b) => {
        const kindDiff = kindOrder[a.kind] - kindOrder[b.kind]
        if (kindDiff !== 0) return kindDiff
        return a.label.localeCompare(b.label, undefined, { numeric: true })
      })
  }, [registry, query, kind, status])

  const unique = useMemo(() => {
    if (!registry) return { ids: 0, contents: 0, paths: 0 }
    return {
      ids: new Set(registry.records.map((record) => record.id)).size,
      contents: new Set(registry.records.map((record) => record.content)).size,
      paths: new Set(registry.records.map((record) => record.path)).size,
    }
  }, [registry])

  const resetFilters = () => {
    setQuery('')
    setKind('all')
    setStatus('all')
    setVisible(30)
  }

  const updateKind = (next: 'all' | QrRecord['kind']) => {
    setKind(next)
    setVisible(30)
  }

  const updateStatus = (next: 'all' | 'verified' | 'marked') => {
    setStatus(next)
    setVisible(30)
  }

  const shown = filtered.slice(0, visible)
  const duplicates =
    registry === null
      ? 0
      : registry.records.length -
        Math.min(unique.ids, unique.contents, unique.paths)

  return (
    <div className="qr-admin">
      <header className="qr-admin__header">
        <a className="qr-admin__brand" href="./">
          <span className="brand-mark">
            <Icon name="pin" size={20} />
          </span>
          <span>
            <span className="brand-kicker">PVPPCOE · Phase 4</span>
            <strong>Campus Navigator</strong>
          </span>
        </a>
        <nav className="qr-admin__nav" aria-label="QR tools">
          <a href="./">
            <Icon name="map" size={15} />
            Campus map
          </a>
          <a href="?page=signage">
            <Icon name="print" size={15} />
            Signage family
          </a>
          <a href="?page=accessibility">
            <Icon name="accessibility" size={15} />
            Access &amp; safety
          </a>
          <a href="?page=brand">
            <Icon name="sparkle" size={15} />
            Brand kit
          </a>
          <a href="?page=presentation">
            <Icon name="book" size={15} />
            Presentation
          </a>
        </nav>
      </header>

      <main className="qr-admin__main">
        <section className="qr-admin__intro">
          <p className="eyebrow">Phase 4 · QR-based identification</p>
          <h1>QR registry &amp; deep links</h1>
          <p>
            Every QR code below is generated from the stable building, floor and room IDs already used by the
            campus map. One destination, one code. Partial or indicative records are marked before anything is
            printed for a wall.
          </p>
          <div className="qr-admin__intro-actions">
            <a className="btn btn--primary" href="?page=signage">
              <Icon name="print" size={16} />
              Open signage family
            </a>
            <a className="btn btn--ghost" href="./">
              <Icon name="map" size={16} />
              Back to campus map
            </a>
          </div>
        </section>

        {loading && (
          <div className="qr-admin__state">
            <span className="spinner" aria-hidden="true" />
            <p>Loading the QR registry…</p>
          </div>
        )}

        {!loading && error && (
          <div className="qr-admin__state qr-admin__state--error">
            <Icon name="warning" size={24} />
            <h2>Registry unavailable</h2>
            <p>{error}</p>
            <p className="muted">
              Run <code>npm run qr:build</code> to regenerate <code>public/data/qr-registry.json</code>.
            </p>
            <button type="button" className="btn btn--primary" onClick={onRetry}>
              Retry
            </button>
          </div>
        )}

        {registry && !loading && (
          <>
            <section className="qr-admin__stats" aria-label="Registry summary">
              <div className="qr-stat">
                <strong>{registry.counts.total}</strong>
                <span>Total QR records</span>
                <small>{unique.ids} unique IDs</small>
              </div>
              <div className="qr-stat">
                <strong>{registry.counts.buildings}</strong>
                <span>Buildings</span>
                <small>{registry.counts.buildingsVerified} verified · {registry.counts.buildingsMarked} marked</small>
              </div>
              <div className="qr-stat">
                <strong>{registry.counts.floors}</strong>
                <span>Floors</span>
                <small>Main academic block</small>
              </div>
              <div className="qr-stat">
                <strong>{registry.counts.rooms}</strong>
                <span>Rooms</span>
                <small>{registry.counts.roomsPinned} with pins · {registry.counts.roomsMarked} to verify</small>
              </div>
            </section>

            <section className="qr-admin__health">
              <div className="qr-admin__health-head">
                <span className="qr-admin__health-icon">
                  <Icon name="check" size={18} />
                </span>
                <div>
                  <h2>Registry health</h2>
                  <p>
                    {duplicates === 0
                      ? 'No duplicate record IDs, QR contents or deep-link paths were found.'
                      : `${duplicates} duplicate value${duplicates === 1 ? '' : 's'} found. Re-run the generator.`}
                  </p>
                </div>
              </div>
              <dl>
                <div>
                  <dt>Unique record IDs</dt>
                  <dd>{unique.ids} / {registry.counts.total}</dd>
                </div>
                <div>
                  <dt>Unique destinations</dt>
                  <dd>{unique.contents} / {registry.counts.total}</dd>
                </div>
                <div>
                  <dt>Unique deep links</dt>
                  <dd>{unique.paths} / {registry.counts.total}</dd>
                </div>
                <div>
                  <dt>Marked for verification</dt>
                  <dd>{registry.counts.markedUnverified}</dd>
                </div>
              </dl>
              <p className="qr-admin__health-note">
                Asset decode checks run with <code>npm run qr:verify</code>. The verification step reads every PNG,
                decodes it and compares the result with the intended deep link.
              </p>
            </section>

            <section className="qr-admin__base">
              <div>
                <p className="eyebrow">Base URL used for QR contents</p>
                <code>{registry.baseUrl}</code>
              </div>
              <span className={`qr-env qr-env--${registry.environment}`}>
                {registry.environment === 'development' ? 'Development assets' : 'Deployment assets'}
              </span>
              <p>
                {registry.environment === 'development'
                  ? 'These assets point at the local dev server. Rebuild with the public campus domain before printing production signage.'
                  : 'These assets point at the configured campus domain. Regenerate and re-verify them whenever that domain changes.'}
              </p>
            </section>

            <section className="qr-admin__regen">
              <h2>Regenerate when a destination changes</h2>
              <p>
                IDs stay stable. Rebuild the registry after changing a building, floor or room record, then re-run
                the decoder check:
              </p>
              <pre>
                <code>{`npm run qr:build\nnpm run qr:build:prod -- --base https://campus.example.edu\nnpm run qr:verify`}</code>
              </pre>
              <p className="muted">
                The build clears <code>public/qr</code> first, so deleted or renamed destinations cannot leave stale
                codes behind. <code>npm run qr:build:prod</code> rejects missing or localhost URLs, and{' '}
                <code>npm run qr:verify</code> writes the 161-row CSV audit to <code>docs/qr-audit-report.csv</code>.
              </p>
            </section>

            <section className="qr-admin__filters" aria-label="Filter QR records">
              <label className="search-field">
                <Icon name="search" size={17} />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value)
                    setVisible(30)
                  }}
                  placeholder="Search label, ID, room number or path…"
                  aria-label="Search QR registry"
                />
              </label>
              <div className="qr-admin__chips" role="group" aria-label="Record type">
                {(['all', 'campus', 'building', 'floor', 'room'] as const).map((entry) => (
                  <button
                    key={entry}
                    type="button"
                    className={`qr-chip${kind === entry ? ' is-active' : ''}`}
                    onClick={() => updateKind(entry)}
                    aria-pressed={kind === entry}
                  >
                    {entry === 'all' ? 'All types' : kindLabel[entry]}
                    <span>
                      {entry === 'all'
                        ? registry.counts.total
                        : registry.records.filter((record) => record.kind === entry).length}
                    </span>
                  </button>
                ))}
              </div>
              <div className="qr-admin__chips" role="group" aria-label="Verification status">
                {(['all', 'verified', 'marked'] as const).map((entry) => (
                  <button
                    key={entry}
                    type="button"
                    className={`qr-chip qr-chip--status${status === entry ? ' is-active' : ''}`}
                    onClick={() => updateStatus(entry)}
                    aria-pressed={status === entry}
                  >
                    {entry === 'all' ? 'Any status' : entry === 'verified' ? 'Verified only' : 'Needs verification'}
                  </button>
                ))}
              </div>
            </section>

            <section className="qr-admin__results" aria-live="polite">
              <div className="qr-admin__results-head">
                <h2>
                  {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
                </h2>
                {filtersActive && (
                  <button type="button" className="text-btn" onClick={resetFilters}>
                    Clear filters
                  </button>
                )}
              </div>

              {filtered.length === 0 ? (
                <div className="qr-admin__state">
                  <Icon name="search" size={24} />
                  <p>No QR records match those filters.</p>
                  <button type="button" className="btn btn--ghost btn--small" onClick={resetFilters}>
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="qr-admin__list">
                  {shown.map((record) => (
                    <QrRow key={record.id} record={record} />
                  ))}
                </div>
              )}

              {visible < filtered.length && (
                <button
                  type="button"
                  className="btn btn--ghost qr-admin__more"
                  onClick={() => setVisible((value) => value + 30)}
                >
                  Show 30 more · {filtered.length - visible} remaining
                </button>
              )}
            </section>
          </>
        )}
      </main>

      <footer className="qr-admin__footer">
        <span>PVPPCOE &amp; Visual Arts · Chunabhatti, Mumbai</span>
        <span>Phase 4 · Static deep links, no backend required</span>
      </footer>
    </div>
  )
}

function QrRow({ record }: { record: QrRecord }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(record.content)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      window.prompt('Copy this QR link:', record.content)
    }
  }

  return (
    <article className="qr-row">
      <a className="qr-row__thumb" href={record.path} aria-label={`Open ${record.label}`}>
        <QrImage record={record} />
      </a>
      <div className="qr-row__main">
        <div className="qr-row__flags">
          <span className={`qr-kind qr-kind--${record.kind}`}>{kindLabel[record.kind]}</span>
          <span className={`confidence confidence--${record.status === 'verified' ? 'verified' : 'partial'}`}>
            <span className="confidence__dot" aria-hidden="true" />
            {statusLabel[record.status]}
          </span>
          {record.kind === 'room' && record.hasPin === false && (
            <span className="qr-flag">No map pin</span>
          )}
        </div>
        <h3>{record.label}</h3>
        <p>{record.subtitle}</p>
        <code>{record.path}</code>
        {record.status !== 'verified' && <p className="qr-row__verify">{record.verification}</p>}
      </div>
      <div className="qr-row__actions">
        <a href={record.path} className="qr-action">
          <Icon name="external" size={14} />
          Test link
        </a>
        <a
          href={publicUrl(record.asset.svg)}
          download={`${record.id}.svg`}
          className="qr-action"
          title="Download print-ready SVG"
        >
          <Icon name="download" size={14} />
          SVG
        </a>
        <a
          href={publicUrl(record.asset.png)}
          download={`${record.id}.png`}
          className="qr-action"
          title="Download PNG"
        >
          <Icon name="download" size={14} />
          PNG
        </a>
        <button type="button" className="qr-action" onClick={copy}>
          <Icon name={copied ? 'check' : 'share'} size={14} />
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </article>
  )
}
