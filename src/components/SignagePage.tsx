import { useMemo } from 'react'
import type { CampusData, IndoorData, IndoorFloor, QrRecord, QrRegistry } from '../types'
import { publicUrl } from '../hooks/useCampusData'
import { Icon } from './Icon'
import { QrImage } from './QrCard'
import { SafetyIcon, type SafetyIconName } from './SafetyIcon'
import '../styles/signage.css'

interface SignagePageProps {
  registry: QrRegistry | null
  indoor: IndoorData | null
  campus: CampusData | null
  loading: boolean
  error: string | null
  onRetry: () => void
}

const boardFamilies = [
  {
    id: 'A',
    name: 'Building entrance board',
    size: 'A2 portrait · 420 × 594 mm',
    bleed: '3 mm bleed · 15 mm safe margin',
    material: '5 mm matte acrylic · UV anti-glare laminate',
    placement: 'Beside the main entrance doors, clear of the door swing.',
    mounting: 'Stainless standoffs, 1,500 mm centre.',
  },
  {
    id: 'B',
    name: 'Floor directory board',
    size: 'A3 portrait · 297 × 420 mm',
    bleed: '3 mm bleed · 12 mm safe margin',
    material: '3 mm acrylic or print in snap frame · matte laminate',
    placement: 'Lift lobby, stair landing or main corridor junction.',
    mounting: 'Aluminium snap frame or standoffs, 1,450 mm centre.',
  },
  {
    id: 'C',
    name: 'Classroom / room plate',
    size: '150 × 100 mm landscape',
    bleed: '3 mm bleed · 8 mm safe margin',
    material: '2 mm matte acrylic or anodised aluminium · matte finish',
    placement: 'Wall beside the door handle, not on the door leaf.',
    mounting: 'Concealed VHB tape + mechanical pin, 1,450 mm centre.',
  },
  {
    id: 'D',
    name: 'Department information board',
    size: 'A3 landscape · 420 × 297 mm',
    bleed: '3 mm bleed · 12 mm safe margin',
    material: '3 mm matte acrylic · anti-glare print face',
    placement: 'Department reception or outside the department office.',
    mounting: 'Stainless standoffs, 1,450 mm centre.',
  },
  {
    id: 'E',
    name: 'Visitor information board',
    size: 'A2 landscape · 594 × 420 mm',
    bleed: '3 mm bleed · 15 mm safe margin',
    material: '4 mm aluminium composite (ACP) · UV weatherproof matte',
    placement: 'Main gate, security cabin or visitor reception.',
    mounting: 'Weatherproof freestanding frame or 5 mm wall panel.',
  },
  {
    id: 'F',
    name: 'Directional fingerpost',
    size: '1,200 × 200 mm landscape',
    bleed: '3 mm bleed · 12 mm safe margin',
    material: '3 mm powder-coated aluminium · UV matte vinyl',
    placement: 'Campus road junction or pedestrian decision point.',
    mounting: 'Twin-post aluminium channel, 2,100 mm clear height.',
  },
  {
    id: 'G',
    name: 'Regulatory plate',
    size: '200 × 200 mm square',
    bleed: '3 mm bleed · 10 mm safe margin',
    material: '3 mm matte acrylic or rigid PVC · non-reflective',
    placement: 'Beside the relevant door or zone; one message per plate.',
    mounting: 'Concealed fixing or standoffs, 1,450 mm centre.',
  },
  {
    id: 'H',
    name: 'Temporary event board',
    size: 'A2 portrait · 420 × 594 mm',
    bleed: '3 mm bleed · 15 mm safe margin',
    material: '5 mm foam board or poster · matte aqueous stock',
    placement: 'Event entrance or registration desk; remove after the event.',
    mounting: 'Freestanding easel or snap frame.',
  },
  {
    id: 'I',
    name: 'Parking identification board (proposed)',
    size: '400 × 600 mm portrait',
    bleed: '3 mm bleed · 15 mm safe margin',
    material: '4 mm aluminium composite (ACP) · UV weatherproof matte',
    placement: 'West & South Parking entry points (verify bay limits on site).',
    mounting: 'Galvanised post clamp or masonry anchors, 1,800 mm centre.',
  },
  {
    id: 'J',
    name: 'Gate information board (proposed)',
    size: 'A3 landscape · 420 × 297 mm',
    bleed: '3 mm bleed · 12 mm safe margin',
    material: '4 mm aluminium composite (ACP) · UV weatherproof matte',
    placement: 'Main Campus Gate security cabin / pedestrian gate.',
    mounting: 'Anti-tamper standoffs on security booth wall, 1,500 mm centre.',
  },
  {
    id: 'K',
    name: 'Campus map / You Are Here board (proposed)',
    size: 'A2 landscape · 594 × 420 mm',
    bleed: '3 mm bleed · 15 mm safe margin',
    material: '4 mm ACP + polycarbonate matte overlaminate (no glare)',
    placement: 'Main gate plaza & central green (survey exact angle first).',
    mounting: 'Freestanding lectern or twin-post frame, 1,250 mm centre.',
  },
  {
    id: 'L',
    name: 'Indoor lift, stair, WC, first aid, exit & access plates (proposed)',
    size: '150×100 to 400×200 mm (A3 spec sheet)',
    bleed: '3 mm bleed · 8–10 mm safe margin',
    material: '2–3 mm matte acrylic / photoluminescent rigid PVC for exits',
    placement: 'Lift lobbies, stair landings, washrooms, Room 018, escape doors.',
    mounting: '1,400–1,600 mm wall mount (escape signs above/beside doors).',
  },
]

export function SignagePage({ registry, indoor, campus, loading, error, onRetry }: SignagePageProps) {
  const records = registry?.records ?? []
  const mainBuilding = records.find(
    (record) => record.kind === 'building' && record.buildingId === 'main-academic',
  )
  const floorRecord = records.find(
    (record) => record.kind === 'floor' && record.floorId === 'second',
  )
  const roomRecord = records.find((record) => record.roomId === 'second-216')
  const roomWithoutPin = records.find((record) => record.roomId === 'ground-002')
  const visitorRecord = records.find((record) => record.kind === 'campus')
  const parkingRecord =
    records.find((record) => record.kind === 'building' && record.buildingId === 'parking-west') ??
    visitorRecord
  const gateRecord =
    records.find((record) => record.kind === 'building' && record.buildingId === 'main-gate') ??
    visitorRecord
  const partialBuilding = records.find(
    (record) => record.kind === 'building' && record.id === 'qr-building-padmabhushan',
  )

  const floorRooms = useMemo<IndoorFloor | null>(
    () => indoor?.floors.find((floor) => floor.id === 'second') ?? null,
    [indoor],
  )

  const department =
    mainBuilding?.departments?.find((entry) => entry === 'Visual Arts') ??
    mainBuilding?.departments?.[0] ??
    'Department directory'
  const generated = registry
    ? new Date(registry.generatedAt).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null

  if (loading) {
    return (
      <div className="signage-page signage-page--state">
        <span className="spinner" aria-hidden="true" />
        <p>Loading the QR signage family…</p>
      </div>
    )
  }

  if (error || !registry || !mainBuilding || !floorRecord || !roomRecord || !visitorRecord) {
    return (
      <div className="signage-page signage-page--state">
        <div className="signage-error">
          <span className="signage-error__icon">
            <Icon name="warning" size={26} />
          </span>
          <p className="eyebrow">Phase 4 · Signage</p>
          <h1>Signage data is not available</h1>
          <p>{error ?? 'The QR registry is missing one or more board records.'}</p>
          <p className="muted">
            Run <code>npm run qr:build</code> to regenerate the registry and QR assets.
          </p>
          <div className="signage-error__actions">
            <button type="button" className="btn btn--primary" onClick={onRetry}>
              Retry
            </button>
            <a className="btn btn--ghost" href="./">
              Back to campus map
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="signage-page">
      <header className="signage-page__header">
        <a className="signage-page__brand" href="./">
          <span className="campus-mark">
            <Icon name="pin" size={20} />
          </span>
          <span>
            <span className="brand-kicker">PVPPCOE · Phase 4</span>
            <strong>Campus Navigator</strong>
          </span>
        </a>
        <nav className="signage-page__nav" aria-label="Signage tools">
          <a href="./">
            <Icon name="map" size={15} />
            Campus map
          </a>
          <a href="?page=qr">
            <Icon name="qr" size={15} />
            QR registry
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
          <button type="button" className="btn btn--primary btn--small" onClick={() => window.print()}>
            <Icon name="print" size={15} />
            Print design sheet
          </button>
        </nav>
      </header>

      <main>
        <section className="sgn-intro">
          <div className="sgn-intro__copy">
            <p className="eyebrow">Physical wayfinding · QR signage family</p>
            <h1>
              One campus.
              <br />
              One scan away.
            </h1>
            <p>
              A coordinated signage family that connects the entrance, floor lobby, classroom door, department
              reception and visitor gate to the same campus map. The visual system is built from the existing
              PVPPCOE palette, the Campus Navigator pin mark and the approved campus data.
            </p>
            <div className="sgn-intro__actions">
              <a className="btn btn--primary" href="#board-family">
                <Icon name="layers" size={16} />
                View the complete family
              </a>
              <a className="btn btn--ghost" href="#mockups">
                <Icon name="building" size={16} />
                See placement mockups
              </a>
            </div>
          </div>
          <div className="sgn-intro__stats">
            <div>
              <strong>12</strong>
              <span>signage sheets</span>
            </div>
            <div>
              <strong>{registry.counts.total}</strong>
              <span>unique QR records</span>
            </div>
            <div>
              <strong>{registry.counts.floors}</strong>
              <span>floor directories</span>
            </div>
            <div>
              <strong>{registry.counts.rooms}</strong>
              <span>room records</span>
            </div>
          </div>
          <p className="sgn-intro__meta">
            Design sheet generated {generated} · QR assets point at <code>{registry.baseUrl}</code> ·{' '}
            {registry.environment === 'development' ? 'development preview' : 'deployment build'}
          </p>
        </section>

        <section className="sgn-system" aria-labelledby="system-title">
          <div className="sgn-section-head">
            <div>
              <p className="eyebrow">Design system</p>
              <h2 id="system-title">Quiet confidence, one visual language</h2>
            </div>
            <p>
              Deep campus green, warm paper and a single amber accent. Fraunces carries the destination name;
              Plus Jakarta Sans carries instructions. QR codes always sit on a light quiet-zone panel.
            </p>
          </div>

          <div className="sgn-system__grid">
            <div className="sgn-token">
              <span className="sgn-token__eyebrow">Palette</span>
              <div className="sgn-swatches">
                <span style={{ background: '#1f5a40' }}><b>#1F5A40</b><small>Campus green</small></span>
                <span style={{ background: '#143d2c' }}><b>#143D2C</b><small>Deep green</small></span>
                <span style={{ background: '#e5a13c' }}><b>#E5A13C</b><small>Signal amber</small></span>
                <span style={{ background: '#fffdf8' }}><b>#FFFDF8</b><small>Warm paper</small></span>
                <span style={{ background: '#f2efe6' }}><b>#F2EFE6</b><small>Stone</small></span>
              </div>
            </div>

            <div className="sgn-token">
              <span className="sgn-token__eyebrow">Typography</span>
              <p className="sgn-type-demo sgn-type-demo--serif">Seminar Hall 216</p>
              <p className="sgn-type-demo sgn-type-demo--sans">
                Scan to explore this building. Floor directory, departments and facilities in one link.
              </p>
              <p className="sgn-token__small">Fraunces 600 · Plus Jakarta Sans 500/700/800</p>
            </div>

            <div className="sgn-token">
              <span className="sgn-token__eyebrow">QR construction</span>
              <ul className="sgn-rules">
                <li>Dark green modules on warm paper, not pure black.</li>
                <li>Four-module quiet zone; never crop or stretch.</li>
                <li>Minimum printed code: 30 × 30 mm.</li>
                <li>Matte laminate only — no reflective glass over the code.</li>
                <li>Test scan at 300–500 mm before mounting.</li>
              </ul>
            </div>

            <div className="sgn-token">
              <span className="sgn-token__eyebrow">Verification states</span>
              <div className="sgn-status-stack">
                <StatusPill status="verified" />
                <p>Identity, location and link checked. Safe to fabricate.</p>
                <StatusPill status="partial" />
                <p>Name or function is partly confirmed. Print only after an on-site check.</p>
                <StatusPill status="indicative" />
                <p>Indicative position. Do not present it as an exact entrance location.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="sgn-gallery" id="board-family" aria-labelledby="family-title">
          <div className="sgn-section-head">
            <div>
              <p className="eyebrow">The family</p>
              <h2 id="family-title">Complete outdoor &amp; indoor signage family</h2>
            </div>
            <p>
              Boards A–E handle building, floor, room, department and visitor wayfinding. Boards F–K add directional
              fingerposts, regulatory notices, temporary events, parking, gate info and a You-Are-Here campus map;
              sheet L unifies the six indoor lift, stair, washroom, first-aid, exit and accessibility plates.
            </p>
          </div>

          <div className="sgn-sheet sgn-sheet--portrait sgn-sheet--a2-portrait" id="building-board">
            <div className="sgn-sheet__label">
              <span>A · Building entrance board</span>
              <span>A2 portrait · 420 × 594 mm</span>
            </div>
            <BuildingBoard record={mainBuilding} />
          </div>

          <div className="sgn-sheet sgn-sheet--portrait sgn-sheet--a3-portrait" id="floor-board">
            <div className="sgn-sheet__label">
              <span>B · Floor directory board</span>
              <span>A3 portrait · 297 × 420 mm</span>
            </div>
            <FloorBoard record={floorRecord} floor={floorRooms} />
          </div>

          <div className="sgn-sheet sgn-sheet--landscape sgn-sheet--room" id="room-plate">
            <div className="sgn-sheet__label">
              <span>C · Classroom / room plate</span>
              <span>150 × 100 mm landscape</span>
            </div>
            <RoomPlate record={roomRecord} />
          </div>

          <div className="sgn-sheet sgn-sheet--landscape sgn-sheet--a3-landscape" id="department-board">
            <div className="sgn-sheet__label">
              <span>D · Department information board</span>
              <span>A3 landscape · 420 × 297 mm</span>
            </div>
            <DepartmentBoard record={mainBuilding} department={department} />
          </div>

          <div className="sgn-sheet sgn-sheet--landscape sgn-sheet--a2-landscape" id="visitor-board">
            <div className="sgn-sheet__label">
              <span>E · Visitor information board</span>
              <span>A2 landscape · 594 × 420 mm</span>
            </div>
            <VisitorBoard record={visitorRecord} campus={campus} />
          </div>

          <div className="sgn-sheet sgn-sheet--landscape sgn-sheet--fingerpost" id="fingerpost-board">
            <div className="sgn-sheet__label">
              <span>F · Directional fingerpost</span>
              <span>1,200 × 200 mm landscape</span>
            </div>
            <FingerpostBoard record={visitorRecord} />
          </div>

          <div className="sgn-sheet sgn-sheet--square sgn-sheet--regulatory" id="regulatory-plate">
            <div className="sgn-sheet__label">
              <span>G · Regulatory plate</span>
              <span>200 × 200 mm square</span>
            </div>
            <RegulatoryPlate />
          </div>

          <div className="sgn-sheet sgn-sheet--portrait sgn-sheet--a2-portrait" id="event-board">
            <div className="sgn-sheet__label">
              <span>H · Temporary event board</span>
              <span>A2 portrait · 420 × 594 mm</span>
            </div>
            <TemporaryEventBoard record={visitorRecord} campus={campus} />
          </div>

          <div className="sgn-sheet sgn-sheet--portrait sgn-sheet--parking" id="parking-board">
            <div className="sgn-sheet__label">
              <span>I · Parking identification board · Proposed design</span>
              <span>400 × 600 mm portrait</span>
            </div>
            <ParkingBoard record={parkingRecord ?? visitorRecord} />
          </div>

          <div className="sgn-sheet sgn-sheet--landscape sgn-sheet--a3-landscape" id="gate-board">
            <div className="sgn-sheet__label">
              <span>J · Gate information board · Proposed design</span>
              <span>A3 landscape · 420 × 297 mm</span>
            </div>
            <GateBoard record={gateRecord ?? visitorRecord} campus={campus} />
          </div>

          <div className="sgn-sheet sgn-sheet--landscape sgn-sheet--a2-landscape" id="you-are-here-board">
            <div className="sgn-sheet__label">
              <span>K · Campus map / You Are Here board · Proposed design</span>
              <span>A2 landscape · 594 × 420 mm</span>
            </div>
            <YouAreHereBoard record={visitorRecord} campus={campus} />
          </div>

          <div className="sgn-sheet sgn-sheet--landscape sgn-sheet--a3-landscape" id="indoor-facility-plates">
            <div className="sgn-sheet__label">
              <span>L · Indoor lift, stair, washroom, first aid, exit &amp; access plates · Proposed</span>
              <span>A3 landscape spec sheet · individual plate sizes shown</span>
            </div>
            <IndoorSafetyBoard />
          </div>
        </section>

        <section className="sgn-mockups" id="mockups" aria-labelledby="mockups-title">
          <div className="sgn-section-head">
            <div>
              <p className="eyebrow">Conceptual placement mockups · 11 scenes</p>
              <h2 id="mockups-title">Architectural scale &amp; placement across campus</h2>
            </div>
            <p>
              No site photographs were supplied, so every view below is an architectural conceptual elevation with a
              1,680 mm human scale reference, mounting datum and the real board layout. Scenes 10 and 11 use artwork
              and UI captured from the live app. Never present these renders as finished site photographs.
            </p>
          </div>

          <div className="sgn-mock-grid">
            <figure className="sgn-mock sgn-mock--wide">
              <div className="sgn-mock__bar">
                <span>01 · Main campus entrance</span>
                <em>A3 landscape · 1,500 mm centre · Conceptual mockup</em>
              </div>
              <div className="sgn-scene sgn-scene--main-gate">
                <span className="sgn-scene__sky" aria-hidden="true" />
                <span className="sgn-scene__arch" aria-hidden="true">
                  <i>PVPPCOE &amp; VISUAL ARTS · CHUNABHATTI</i>
                </span>
                <span className="sgn-scene__cabin" aria-hidden="true" />
                <span className="sgn-scene__gate" aria-hidden="true" />
                <span className="sgn-scene__asphalt" aria-hidden="true" />
                <span className="sgn-scene__barrier" aria-hidden="true" />
                <ScalePerson className="sgn-scene__person sgn-scene__person--gate" />
                <span className="sgn-scene__datum" style={{ bottom: '42%' }} aria-hidden="true">
                  1,500 mm
                </span>
                <div className="sgn-scene__board sgn-scene__board--gate">
                  <GateBoard record={gateRecord ?? visitorRecord} campus={campus} />
                </div>
              </div>
              <figcaption>
                <strong>01 · Main campus entrance (Gate J)</strong>
                <span>Mounted on the security cabin flank beside the pedestrian entry. Gate hours and entry protocol stay marked for site confirmation.</span>
              </figcaption>
            </figure>

            <figure className="sgn-mock sgn-mock--wide">
              <div className="sgn-mock__bar">
                <span>02 · Building entrance</span>
                <em>A2 portrait · 1,500 mm centre · Conceptual mockup</em>
              </div>
              <div className="sgn-scene sgn-scene--entrance">
                <span className="sgn-scene__sun" aria-hidden="true" />
                <span className="sgn-scene__canopy" aria-hidden="true" />
                <div className="sgn-scene__facade">
                  <span className="sgn-scene__door" aria-hidden="true">
                    <i />
                    <i />
                  </span>
                  <span className="sgn-scene__door-sign" aria-hidden="true">MAIN ACADEMIC BLOCK · NORTH ENTRY</span>
                  <ScalePerson className="sgn-scene__person sgn-scene__person--facade" />
                  <div className="sgn-scene__board">
                    <BuildingBoard record={mainBuilding} />
                  </div>
                </div>
                <span className="sgn-scene__ground" aria-hidden="true" />
                <span className="sgn-scene__planter" aria-hidden="true" />
              </div>
              <figcaption>
                <strong>02 · Building entrance (Main Academic North Entry · Board A)</strong>
                <span>5 mm matte acrylic on stainless standoffs beside the glazed doors, clear of door swing. QR sits at eye level.</span>
              </figcaption>
            </figure>

            <figure className="sgn-mock">
              <div className="sgn-mock__bar">
                <span>03 · Outdoor directional signage</span>
                <em>1,200 × 200 mm · 2,100 mm clear · Conceptual</em>
              </div>
              <div className="sgn-scene sgn-scene--directional">
                <span className="sgn-scene__sky" aria-hidden="true" />
                <span className="sgn-scene__lawn" aria-hidden="true" />
                <span className="sgn-scene__walkway" aria-hidden="true" />
                <span className="sgn-scene__posts" aria-hidden="true" />
                <ScalePerson className="sgn-scene__person sgn-scene__person--dir" />
                <div className="sgn-scene__finger">
                  <FingerpostBoard record={visitorRecord} />
                </div>
              </div>
              <figcaption>
                <strong>03 · Outdoor directional fingerpost (Board F)</strong>
                <span>Twin-post aluminium frame at pedestrian junction with 2,100 mm clear height. Arrows remain placeholders until paths are surveyed.</span>
              </figcaption>
            </figure>

            <figure className="sgn-mock">
              <div className="sgn-mock__bar">
                <span>04 · Visitor information board</span>
                <em>A2 landscape · Freestanding · Conceptual</em>
              </div>
              <div className="sgn-scene sgn-scene--visitor">
                <span className="sgn-scene__sky" aria-hidden="true" />
                <span className="sgn-scene__plaza-wall" aria-hidden="true" />
                <span className="sgn-scene__asphalt" aria-hidden="true" />
                <span className="sgn-scene__shrub" aria-hidden="true" />
                <ScalePerson className="sgn-scene__person sgn-scene__person--vis" />
                <div className="sgn-scene__board sgn-scene__board--wide">
                  <VisitorBoard record={visitorRecord} campus={campus} />
                </div>
              </div>
              <figcaption>
                <strong>04 · Visitor information kiosk (Board E)</strong>
                <span>Freestanding ACP frame at main arrival plaza. Opens the campus map before visitors enter the academic zone.</span>
              </figcaption>
            </figure>

            <figure className="sgn-mock">
              <div className="sgn-mock__bar">
                <span>05 · Indoor floor directory</span>
                <em>A3 portrait · 1,450 mm centre · Conceptual</em>
              </div>
              <div className="sgn-scene sgn-scene--corridor">
                <span className="sgn-scene__ceiling" aria-hidden="true" />
                <span className="sgn-scene__wall" aria-hidden="true" />
                <span className="sgn-scene__doorway" aria-hidden="true" />
                <span className="sgn-scene__floor" aria-hidden="true" />
                <ScalePerson className="sgn-scene__person sgn-scene__person--corr" />
                <div className="sgn-scene__board">
                  <FloorBoard record={floorRecord} floor={floorRooms} />
                </div>
              </div>
              <figcaption>
                <strong>05 · Second-floor lift lobby (Board B)</strong>
                <span>A3 directory beside the corridor junction, pairing the AICTE floor scan extract with room list and floor QR.</span>
              </figcaption>
            </figure>

            <figure className="sgn-mock">
              <div className="sgn-mock__bar">
                <span>06 · Classroom door plate</span>
                <em>150 × 100 mm · 1,450 mm centre · Conceptual</em>
              </div>
              <div className="sgn-scene sgn-scene--classroom">
                <span className="sgn-scene__wall" aria-hidden="true" />
                <span className="sgn-scene__door-frame" aria-hidden="true">
                  <span className="sgn-scene__door-panel">
                    <i className="sgn-scene__vision" />
                    <i className="sgn-scene__handle" />
                  </span>
                </span>
                <span className="sgn-scene__floor" aria-hidden="true" />
                <div className="sgn-scene__plate">
                  <RoomPlate record={roomRecord} />
                </div>
              </div>
              <figcaption>
                <strong>06 · Seminar Hall 216 door plate (Board C)</strong>
                <span>Mounted on the latch-side wall 150 mm from the frame, never on the moving door leaf. Room number remains legible without scanning.</span>
              </figcaption>
            </figure>

            <figure className="sgn-mock">
              <div className="sgn-mock__bar">
                <span>07 · Department board</span>
                <em>A3 landscape · 1,450 mm centre · Conceptual</em>
              </div>
              <div className="sgn-scene sgn-scene--department">
                <span className="sgn-scene__wall" aria-hidden="true" />
                <span className="sgn-scene__window" aria-hidden="true" />
                <span className="sgn-scene__desk" aria-hidden="true" />
                <span className="sgn-scene__plant" aria-hidden="true" />
                <span className="sgn-scene__floor" aria-hidden="true" />
                <div className="sgn-scene__board">
                  <DepartmentBoard record={mainBuilding} department={department} />
                </div>
              </div>
              <figcaption>
                <strong>07 · Visual Arts department reception (Board D)</strong>
                <span>Standoff acrylic board behind reception. Routes to the building directory until department floors are officially mapped.</span>
              </figcaption>
            </figure>

            <figure className="sgn-mock">
              <div className="sgn-mock__bar">
                <span>08 · Lift &amp; staircase signage</span>
                <em>300 × 300 mm · Proposed · Conceptual</em>
              </div>
              <div className="sgn-scene sgn-scene--lift-stair">
                <span className="sgn-scene__wall" aria-hidden="true" />
                <span className="sgn-scene__lift-bay" aria-hidden="true">
                  <i />
                  <i />
                </span>
                <span className="sgn-scene__stair-bay" aria-hidden="true">
                  <i />
                </span>
                <span className="sgn-scene__floor" aria-hidden="true" />
                <ScalePerson className="sgn-scene__person sgn-scene__person--lift" />
                <div className="sgn-scene__safety sgn-scene__safety--lift">
                  <SafetyIcon name="lift" size={22} />
                  <strong>Lift</strong>
                  <small>Verify floors</small>
                </div>
                <div className="sgn-scene__safety sgn-scene__safety--stair">
                  <SafetyIcon name="stairs" size={22} />
                  <strong>Stairs</strong>
                  <small>Not step-free</small>
                </div>
              </div>
              <figcaption>
                <strong>08 · Lift &amp; staircase landing plates (Sheet L1–L2)</strong>
                <span>Proposed 300 × 300 mm plates separating step-free lift access (blue) from stairs. Requires on-site lift &amp; stairwell survey.</span>
              </figcaption>
            </figure>

            <figure className="sgn-mock sgn-mock--wide">
              <div className="sgn-mock__bar">
                <span>09 · Campus map / You Are Here board</span>
                <em>A2 landscape · 1,250 mm centre · Conceptual mockup</em>
              </div>
              <div className="sgn-scene sgn-scene--yah">
                <span className="sgn-scene__sky" aria-hidden="true" />
                <span className="sgn-scene__lawn" aria-hidden="true" />
                <span className="sgn-scene__walkway" aria-hidden="true" />
                <span className="sgn-scene__lectern-legs" aria-hidden="true" />
                <ScalePerson className="sgn-scene__person sgn-scene__person--yah" />
                <div className="sgn-scene__board sgn-scene__board--yah">
                  <YouAreHereBoard record={visitorRecord} campus={campus} />
                </div>
              </div>
              <figcaption>
                <strong>09 · Campus map / You Are Here board (Board K)</strong>
                <span>Freestanding orientation lectern on the main green plaza. Exact board rotation and &ldquo;You Are Here&rdquo; dot require site placement survey.</span>
              </figcaption>
            </figure>

            <figure className="sgn-mock sgn-mock--wide">
              <div className="sgn-mock__bar">
                <span>10 · Indoor orientation board on the wall</span>
                <em>Board artwork from the live app · 1,450 mm centre · Conceptual mockup</em>
              </div>
              <div className="sgn-scene sgn-scene--lobby">
                <span className="sgn-scene__lobby-ceiling" aria-hidden="true" />
                <span className="sgn-scene__lobby-wall" aria-hidden="true" />
                <span className="sgn-scene__lobby-floor" aria-hidden="true" />
                <span className="sgn-scene__lobby-bench" aria-hidden="true" />
                <span className="sgn-scene__lobby-plant" aria-hidden="true" />
                <ScalePerson className="sgn-scene__person sgn-scene__person--lobby" />
                <span className="sgn-scene__datum" style={{ bottom: '56%' }} aria-hidden="true">
                  1,450 mm
                </span>
                <div className="sgn-scene__frame">
                  <img
                    src={publicUrl('mockups/orientation-board-ground.png')}
                    alt="Ground floor orientation board artwork with colour-coded rooms, numbers and names"
                    loading="lazy"
                  />
                </div>
              </div>
              <figcaption>
                <strong>10 · Ground-floor lobby orientation board (Board B+ variant)</strong>
                <span>
                  The artwork is exported directly from the live board view, so the printed plan and the app cannot
                  drift apart. Lobby wall, floor finish and mounting datum are illustrative only; a site survey must
                  confirm the wall, the 1,450 mm centre height and the entrance point still marked on the plan.
                </span>
              </figcaption>
            </figure>

            <figure className="sgn-mock">
              <div className="sgn-mock__bar">
                <span>11 · Phone experience at the board</span>
                <em>390 × 844 capture · Actual app UI · Conceptual context</em>
              </div>
              <div className="sgn-scene sgn-scene--phone">
                <span className="sgn-scene__phone-wall" aria-hidden="true" />
                <span className="sgn-scene__phone-glow" aria-hidden="true" />
                <div className="sgn-scene__phone">
                  <span className="sgn-scene__phone-notch" aria-hidden="true" />
                  <img
                    src={publicUrl('mockups/navigator-phone.png')}
                    alt="Campus Navigator mobile view showing the ground floor orientation board"
                    loading="lazy"
                  />
                </div>
                <span className="sgn-scene__phone-tag">
                  <Icon name="qr" size={13} />
                  QR opens the same floor
                </span>
              </div>
              <figcaption>
                <strong>11 · Scanning the board QR on a phone</strong>
                <span>
                  This is a real capture of the app at 390 × 844, not a rendered phone. Scan-distance testing on
                  physical boards has not been performed; the QR registry still points at the development URL.
                </span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="sgn-specs" aria-labelledby="specs-title">
          <div className="sgn-section-head">
            <div>
              <p className="eyebrow">Production</p>
              <h2 id="specs-title">Placement &amp; mounting schedule</h2>
            </div>
            <p>
              A signage family only works if the code, the text and the mounting agree. These are the defaults for
              fabrication; confirm wall access and fire regulations on site.
            </p>
          </div>

          <div className="sgn-table-wrap">
            <table className="sgn-table sgn-table--specs">
              <thead>
                <tr>
                  <th>Board / Sign</th>
                  <th>Finished size</th>
                  <th>Bleed &amp; safe margins</th>
                  <th>Material &amp; finish</th>
                  <th>Mounting</th>
                  <th>Placement</th>
                </tr>
              </thead>
              <tbody>
                {boardFamilies.map((board) => (
                  <tr key={board.id}>
                    <td>
                      <span className="sgn-table__id">{board.id}</span>
                      {board.name}
                    </td>
                    <td>{board.size}</td>
                    <td>{board.bleed}</td>
                    <td>{board.material}</td>
                    <td>{board.mounting}</td>
                    <td>{board.placement}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="sgn-notes">
            <div>
              <h3>Do not rely on the code alone</h3>
              <p>
                Every plate repeats the room number, floor and name in large type. QR is an enhancement, not the
                only wayfinding method. Keep printed labels legible for visitors who cannot or prefer not to scan.
              </p>
            </div>
            <div>
              <h3>Verification before fabrication</h3>
              <p>
                Only the main academic block and the turf are verified buildings. Padmabhushan, the sports complex,
                the gate and both parking areas carry a visible verify badge; do not print them as verified.
              </p>
            </div>
            <div>
              <h3>Keep the quiet zone clean</h3>
              <p>
                The generated SVG already includes a four-module quiet zone. Do not add borders, logos or ambient
                graphics inside that margin. If a board is reprinted, regenerate the registry so stale links cannot
                survive a destination change.
              </p>
            </div>
          </div>

          <div className="sgn-print-note">
            <Icon name="print" size={17} />
            <div>
              <strong>Print output &amp; prepress</strong>
              <p>
                Each sheet prints at its declared size: A2, A3, 400 × 600 mm, 1,200 × 200 mm, 200 × 200 mm or
                150 × 100 mm. Bleed (3 mm), crop marks, CMYK conversion and a physical colour proof are{' '}
                <strong>not</strong> embedded in browser print output; add them at prepress using the schedule above.
                Floor-plan extracts are 2017 scans, so verify resolution before enlarging.
              </p>
            </div>
          </div>

          {partialBuilding && (
            <div className="sgn-partial">
              <div>
                <StatusPill status="partial" />
                <h3>Example: Padmabhushan Building</h3>
                <p>
                  The board template is identical, but the status strip changes to <strong>Verify before mounting</strong>{' '}
                  and the footer names the missing confirmation. This is the honest treatment for unverified
                  buildings.
                </p>
              </div>
              <div className="sgn-partial__board">
                <BuildingBoard record={partialBuilding} />
              </div>
            </div>
          )}

          {roomWithoutPin && (
            <div className="sgn-partial sgn-partial--room">
              <div>
                <StatusPill status="partial" />
                <h3>Example: unpinned room</h3>
                <p>
                  Room 002 is listed in the AICTE area statement, but its printed label could not be placed
                  reliably. Its plate routes to the directory record and shows <strong>No map pin</strong>; no
                  invented marker is drawn.
                </p>
              </div>
              <div className="sgn-partial__room">
                <RoomPlate record={roomWithoutPin} />
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="signage-page__footer">
        <div>
          <strong>PVPPCOE Campus Navigator</strong>
          <span>{campus?.address ?? 'Chunabhatti, Mumbai'}</span>
        </div>
        <div>
          <span>Phase 4 · QR identification &amp; physical wayfinding</span>
          <span>
            {registry.counts.total} unique records · {registry.counts.markedUnverified} marked for verification
          </span>
        </div>
      </footer>
    </div>
  )
}

/* Board components ------------------------------------------------------- */

function ScalePerson({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 60 180"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="30" cy="18" r="11" />
      <path d="M16 36c0-5 6-8 14-8s14 3 14 8l4 48h-8l-2-32v48l3 70h-9l-3-50-3 50h-9l3-70V52l-2 32h-8l4-48Z" />
    </svg>
  )
}

function CampusLockup({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`campus-lockup${compact ? ' campus-lockup--compact' : ''}`}>
      <span className="campus-mark">
        <Icon name="pin" size={compact ? 16 : 20} />
      </span>
      <span className="campus-lockup__copy">
        <small>Vasantdada Patil Pratishthan&apos;s</small>
        <strong>PVPPCOE <i>&amp;</i> Visual Arts</strong>
        <em>Campus Navigator</em>
      </span>
    </div>
  )
}

function StatusPill({ status }: { status: QrRecord['status'] }) {
  const label =
    status === 'verified'
      ? 'Verified location'
      : status === 'partial'
        ? 'Verify before mounting'
        : status === 'indicative'
          ? 'Indicative position'
          : 'Unverified'
  return (
    <span className={`sgn-status sgn-status--${status}`}>
      <span className="sgn-status__dot" aria-hidden="true" />
      {label}
    </span>
  )
}

function QrPanel({
  record,
  caption,
  dark = false,
}: {
  record: QrRecord
  caption: string
  dark?: boolean
}) {
  return (
    <div className={`sgn-qr${dark ? ' sgn-qr--dark' : ''}`}>
      <div className="sgn-qr__frame">
        <QrImage record={record} eager />
      </div>
      <p>{caption}</p>
      <code>{record.path}</code>
    </div>
  )
}

function BoardSteps({
  items,
}: {
  items: { step: string; title: string; detail: string }[]
}) {
  return (
    <div className="sgn-steps">
      {items.map((item) => (
        <div key={item.step}>
          <span>{item.step}</span>
          <strong>{item.title}</strong>
          <small>{item.detail}</small>
        </div>
      ))}
    </div>
  )
}

function BuildingBoard({ record }: { record: QrRecord }) {
  const floors = record.floorCount ?? 0
  const departments = record.departments ?? []
  const facilities = record.facilities ?? []
  return (
    <article className="sgn-board sgn-board--building">
      <header className="sgn-board__head">
        <CampusLockup />
        <StatusPill status={record.status} />
      </header>

      <div className="sgn-board__body">
        <div className="sgn-board__copy">
          <p className="sgn-kicker">{record.abbr} · {record.shortLabel}</p>
          <h2>{record.label}</h2>
          <p className="sgn-sub">Main campus · Chunabhatti, Mumbai</p>

          <div className="sgn-fact-row">
            <div>
              <strong>{floors ? `G+${floors - 1}` : '—'}</strong>
              <span>Floors</span>
            </div>
            <div>
              <strong>{departments.length || '—'}</strong>
              <span>Departments</span>
            </div>
            <div>
              <strong>{facilities.length || '—'}</strong>
              <span>Facilities</span>
            </div>
            <div>
              <strong>{record.entranceCount ?? '—'}</strong>
              <span>Entrances</span>
            </div>
          </div>

          <div className="sgn-scan-line">
            <span className="sgn-scan-line__icon">
              <Icon name="qr" size={22} />
            </span>
            <span>
              <strong>{record.instruction}</strong>
              <small>Floor directory, departments and facilities open in the browser.</small>
            </span>
          </div>
        </div>

        <QrPanel record={record} caption="Aim your phone camera at the code" dark />
      </div>

      <div className="sgn-board__inside">
        <div className="sgn-inside-block">
          <span>Floors recorded</span>
          <div className="sgn-inside-chips">
            {(record.floors ?? []).map((entry) => (
              <em key={entry}>{entry}</em>
            ))}
          </div>
        </div>
        <div className="sgn-inside-block">
          <span>Departments</span>
          <div className="sgn-inside-chips">
            {departments.map((entry) => (
              <em key={entry}>{entry}</em>
            ))}
          </div>
        </div>
        <div className="sgn-inside-block sgn-inside-block--wide">
          <span>Facilities</span>
          <div className="sgn-inside-chips">
            {facilities.map((entry) => (
              <em key={entry}>{entry}</em>
            ))}
          </div>
        </div>
      </div>

      <BoardSteps
        items={[
          { step: '01', title: 'Scan the code', detail: 'Open this building page.' },
          { step: '02', title: 'Browse the building', detail: 'Floors, rooms and facilities.' },
          { step: '03', title: 'Ask reception', detail: 'Indoor routes are not recorded.' },
        ]}
      />

      <footer className="sgn-board__foot">
        <span className="sgn-board__foot-note">{record.verification}</span>
        <span>pvppcoe.ac.in · Campus Navigator</span>
      </footer>
    </article>
  )
}

function FloorBoard({ record, floor }: { record: QrRecord; floor: IndoorFloor | null }) {
  const rooms = floor?.rooms ?? []
  const shown = rooms.slice(0, 24)
  return (
    <article className="sgn-board sgn-board--floor">
      <header className="sgn-board__head">
        <CampusLockup compact />
        <span className="sgn-board__tag">Floor directory</span>
      </header>

      <div className="sgn-floor-hero">
        <span className="sgn-floor-badge">{record.shortFloorLabel ?? record.floorId}</span>
        <div>
          <p className="sgn-kicker">{record.shortLabel}</p>
          <h2>{record.floorLabel} floor</h2>
          <p className="sgn-sub">Main Academic Block · AICTE architect plan</p>
        </div>
        <div className="sgn-floor-count">
          <strong>{record.roomCount}</strong>
          <span>rooms</span>
          <small>{record.pinnedCount} mapped pins</small>
        </div>
      </div>

      {record.planSvg && (
        <div className="sgn-plan">
          <img src={publicUrl(record.planSvg)} alt={`${record.floorLabel} floor plan extract`} />
          <span>Floor plan cropped from the approved AICTE drawing</span>
        </div>
      )}

      <div className="sgn-floor-body">
        <div className="sgn-directory">
          <div className="sgn-directory__head">
            <span>Room</span>
            <span>Name</span>
          </div>
          <div className="sgn-directory__list">
            {shown.map((room) => (
              <div key={room.id} className="sgn-directory__row">
                <strong>{room.number ?? '—'}</strong>
                <span>{room.name}</span>
                {room.confidence !== 'verified' && <em>*</em>}
              </div>
            ))}
          </div>
          <p className="sgn-directory__note">
            * Verify this label on site. Full searchable directory opens after scanning.
          </p>
        </div>

        <div className="sgn-floor-qr">
          <QrPanel record={record} caption={record.instruction} dark />
          <p className="sgn-floor-qr__note">
            Mount in the lift lobby or stair landing. The code reopens this floor and its room search.
          </p>
        </div>
      </div>

      <div className="sgn-floor-facts">
        <div>
          <strong>{record.roomCount}</strong>
          <span>rooms listed</span>
        </div>
        <div>
          <strong>{record.pinnedCount}</strong>
          <span>mapped pins</span>
        </div>
        <div>
          <strong>{record.verifiedCount}</strong>
          <span>verified labels</span>
        </div>
        <div>
          <strong>{(record.roomCount ?? 0) - (record.pinnedCount ?? 0)}</strong>
          <span>no map pin</span>
        </div>
        <p>
          No corridor, stair, lift or step-free route is recorded on this sheet. Ask reception for indoor
          directions.
        </p>
      </div>

      <BoardSteps
        items={[
          { step: '01', title: 'Find the room number', detail: 'Match it in the directory.' },
          { step: '02', title: 'Scan the code', detail: 'Open this floor on your phone.' },
          { step: '03', title: 'Ask reception', detail: 'Step-free routes are not surveyed.' },
        ]}
      />

      <footer className="sgn-board__foot">
        <span>AICTE plan · sheet {floor?.sourcePage ?? '—'} · approval CE/2828/BPES/AL</span>
        <span>Campus Navigator · Phase 4</span>
      </footer>
    </article>
  )
}

function RoomPlate({ record }: { record: QrRecord }) {
  return (
    <article className="sgn-board sgn-board--room">
      <div className="sgn-room-id">
        <small>Room</small>
        <strong>{record.number ?? '·'}</strong>
        <span>{record.floorLabel} floor</span>
      </div>
      <div className="sgn-room-copy">
        <CampusLockup compact />
        <p className="sgn-room-cat">{record.categoryLabel}</p>
        <h2>{record.name}</h2>
        <div className="sgn-room-meta">
          <span>{record.hasPin ? 'Pin on floor map' : 'No map pin'}</span>
          <span>{record.status === 'verified' ? 'Verified label' : 'Verify label'}</span>
        </div>
        <div className="sgn-room-qr">
          <div className="sgn-room-qr__frame">
            <QrImage record={record} eager />
          </div>
          <span>
            <strong>{record.instruction}</strong>
            <small>{record.verification}</small>
          </span>
        </div>
      </div>
    </article>
  )
}

function DepartmentBoard({ record, department }: { record: QrRecord; department: string }) {
  const departments = record.departments ?? []
  return (
    <article className="sgn-board sgn-board--department">
      <header className="sgn-board__head">
        <CampusLockup compact />
        <StatusPill status={record.status} />
      </header>

      <div className="sgn-board__body">
        <div className="sgn-board__copy">
          <p className="sgn-kicker">Department information</p>
          <h2>{department}</h2>
          <p className="sgn-sub">{record.label}</p>
          <p className="sgn-dept-copy">
            This board uses the department name exactly as recorded in the campus directory. Floor locations for
            departments are not recorded yet, so the code opens the building directory rather than inventing a
            floor.
          </p>
          <div className="sgn-chip-group">
            <span>Departments in this building</span>
            <div>
              {departments.map((entry) => (
                <em key={entry} className={entry === department ? 'is-current' : undefined}>
                  {entry}
                </em>
              ))}
            </div>
          </div>
          <div className="sgn-scan-line">
            <span className="sgn-scan-line__icon">
              <Icon name="qr" size={22} />
            </span>
            <span>
              <strong>{record.instruction}</strong>
              <small>Open the building page to browse rooms and facilities.</small>
            </span>
          </div>
        </div>

        <QrPanel record={record} caption="Scan for the building directory" dark />
      </div>

      <footer className="sgn-board__foot">
        <span>Department listed in buildings.json · floor not recorded</span>
        <span>Campus Navigator · Phase 4</span>
      </footer>
    </article>
  )
}

function VisitorBoard({ record, campus }: { record: QrRecord; campus: CampusData | null }) {
  return (
    <article className="sgn-board sgn-board--visitor">
      <header className="sgn-board__head">
        <CampusLockup compact />
        <span className="sgn-status sgn-status--verified">
          <span className="sgn-status__dot" aria-hidden="true" />
          Visitor information
        </span>
      </header>

      <div className="sgn-visitor-body">
        <div className="sgn-visitor-copy">
          <p className="sgn-kicker">Welcome to campus</p>
          <h2>Start with one scan.</h2>
          <p className="sgn-visitor-lede">
            Open the campus map, browse buildings and facilities, or search for a department or room. The outdoor
            map is a stylised trace and is not to scale.
          </p>

          <div className="sgn-destinations">
            <span><Icon name="building" size={15} /> Main Academic Block</span>
            <span><Icon name="trophy" size={15} /> Sports Complex &amp; Turf</span>
            <span><Icon name="parking" size={15} /> Parking areas</span>
            <span><Icon name="gate" size={15} /> Main gate &amp; access</span>
          </div>

          <div className="sgn-visitor-map">
            {campus?.map.svg && <img src={publicUrl(campus.map.svg)} alt="Campus map overview" />}
            <span>Stylised campus map · not to scale</span>
          </div>

          <p className="sgn-visitor-contact">
            {campus?.address ?? 'Chunabhatti, Mumbai'} · {campus?.contact?.phone ?? ''}
          </p>
        </div>

        <div className="sgn-visitor-qr">
          <QrPanel record={record} caption={record.instruction} dark />
          <p className="sgn-visitor-caution">
            Outdoor routes use verified walkways only. Entrance accessibility, indoor corridors and lift routes are
            not yet verified; do not treat the map as a step-free guarantee.
          </p>
        </div>
      </div>

      <footer className="sgn-board__foot">
        <span>{record.verification}</span>
        <span>Campus Navigator · Phase 4</span>
      </footer>
    </article>
  )
}

const fingerDestinations = [
  { label: 'Main Academic Block', kind: 'College & Visual Arts' },
  { label: 'Padmabhushan Building', kind: 'Academic building' },
  { label: 'Sports Complex', kind: 'Sports & gymnasium' },
  { label: 'Parking', kind: 'West & South areas' },
]

function FingerpostBoard({ record }: { record: QrRecord }) {
  return (
    <article className="sgn-board sgn-board--fingerpost">
      <div className="sgn-finger-main">
        <div className="sgn-finger-brand">
          <div className="sgn-finger-lockup">
            <span className="campus-mark">
              <Icon name="pin" size={20} />
            </span>
            <span>
              <strong>PVPPCOE</strong>
              <em>Campus Navigator</em>
            </span>
          </div>
        </div>

        <div className="sgn-finger-tabs">
          {fingerDestinations.map((destination) => (
            <div className="sgn-finger-tab" key={destination.label}>
              <span className="sgn-finger-arrow" aria-hidden="true">â†’</span>
              <span className="sgn-finger-copy">
                <strong>{destination.label}</strong>
                <small>{destination.kind}</small>
              </span>
            </div>
          ))}
        </div>

        <div className="sgn-finger-qr">
          <div className="sgn-finger-qr__frame">
            <QrImage record={record} eager />
          </div>
          <span>Scan for the map</span>
        </div>
      </div>

      <footer className="sgn-finger-foot">
        <span>Example destinations · arrows and distances are placeholders</span>
        <span>Set direction only from the surveyed walking route</span>
      </footer>
    </article>
  )
}

function RegulatoryPlate() {
  return (
    <article className="sgn-board sgn-board--regulatory">
      <header className="sgn-board__head sgn-reg-head">
        <span className="sgn-reg-brand">
          <span className="campus-mark">
            <Icon name="pin" size={20} />
          </span>
          <strong>PVPPCOE</strong>
        </span>
        <span className="sgn-board__tag">Proposed policy</span>
      </header>

      <div className="sgn-reg-body">
        <span className="sgn-reg-roundel" aria-hidden="true">
          <i />
        </span>
        <div>
          <p className="sgn-kicker">Campus-wide</p>
          <h2>No smoking</h2>
          <p>Example of four proposed regulatory plates. Confirm the policy with campus administration.</p>
        </div>
      </div>

      <footer className="sgn-board__foot">
        <span>Proposed plate · not an existing campus notice</span>
        <span>200 × 200 mm</span>
      </footer>
    </article>
  )
}

function TemporaryEventBoard({ record, campus }: { record: QrRecord; campus: CampusData | null }) {
  return (
    <article className="sgn-board sgn-board--temporary">
      <header className="sgn-board__head">
        <CampusLockup compact />
        <span className="sgn-board__tag">Temporary event</span>
      </header>

      <div className="sgn-event-body">
        <div className="sgn-event-edition">
          <span>QUASAR 5.0</span>
          <span>PS05 · Design &amp; Branding</span>
        </div>
        <h2>Campus Navigator</h2>
        <p className="sgn-event-lede">
          A campus identity and wayfinding prototype for PVPPCOE &amp; Visual Arts. This temporary board is an
          event template, not a permanent campus sign.
        </p>

        <div className="sgn-event-fields">
          <div>
            <span>Venue</span>
            <strong>Complete before print</strong>
          </div>
          <div>
            <span>Date</span>
            <strong>Complete before print</strong>
          </div>
          <div>
            <span>Host</span>
            <strong>PVPPCOE &amp; Visual Arts</strong>
          </div>
        </div>

        <div className="sgn-event-highlights">
          <span className="sgn-event-highlights__label">What to try</span>
          <div>
            <span>
              <b>01</b>
              Outdoor map
              <small>Buildings, facilities and categories</small>
            </span>
            <span>
              <b>02</b>
              Indoor rooms
              <small>Search floors, rooms and map pins</small>
            </span>
            <span>
              <b>03</b>
              Signs &amp; QR
              <small>Scan a board or print a sheet</small>
            </span>
          </div>
        </div>

        <div className="sgn-event-bottom">
          <div className="sgn-event-map">
            {campus?.map.svg && <img src={publicUrl(campus.map.svg)} alt="Campus map overview" />}
            <span>Stylised campus map · not to scale</span>
          </div>
          <div className="sgn-event-qr">
            <div className="sgn-event-qr__frame">
              <QrImage record={record} eager />
            </div>
            <span>
              <strong>Scan to open the campus map</strong>
              <small>No venue or date is asserted on this sheet until the event team fills it in.</small>
            </span>
          </div>
        </div>
      </div>

      <footer className="sgn-board__foot">
        <span>Remove after the event · do not mount as permanent signage</span>
        <span>Campus Navigator · QUASAR 5.0</span>
      </footer>
    </article>
  )
}

function ParkingBoard({ record }: { record: QrRecord }) {
  return (
    <article className="sgn-board sgn-board--parking">
      <header className="sgn-board__head">
        <CampusLockup compact />
        <span className="sgn-status sgn-status--indicative">
          <span className="sgn-status__dot" aria-hidden="true" />
          Proposed · indicative zone
        </span>
      </header>

      <div className="sgn-parking-body">
        <div className="sgn-parking-badge" aria-hidden="true">
          <strong>P</strong>
          <span>P1 · P2</span>
        </div>
        <p className="sgn-kicker">Campus vehicle zones</p>
        <h2>Campus Parking</h2>
        <p className="sgn-parking-lede">
          West Parking (P1) and South Parking (P2) are traced indicatively from paved areas on the satellite
          reference. Vehicle allocation, bay counts and accessible bays must be surveyed before permanent mounting.
        </p>

        <div className="sgn-parking-zones">
          <div>
            <strong>P1 · West Parking</strong>
            <span>Western campus loop · allocation &amp; capacity to be confirmed</span>
          </div>
          <div>
            <strong>P2 · South Parking</strong>
            <span>Southern campus edge · near turf · capacity to be confirmed</span>
          </div>
          <div>
            <strong>Accessible bays</strong>
            <span>Needs campus verification · do not mark without step-free route check</span>
          </div>
        </div>

        <div className="sgn-parking-qr-row">
          <QrPanel record={record} caption="Scan for parking location on map" dark />
          <div className="sgn-parking-rules">
            <span>Before fabrication</span>
            <ul>
              <li>Confirm two-wheeler vs four-wheeler zones with campus security.</li>
              <li>Verify pedestrian link from parking to Main Academic Block.</li>
              <li>Do not mount indicative zone boards as permanent bay rules.</li>
            </ul>
          </div>
        </div>
      </div>

      <footer className="sgn-board__foot">
        <span>Indicative location · verify capacity and accessible bays on site</span>
        <span>400 × 600 mm · Proposed</span>
      </footer>
    </article>
  )
}

function GateBoard({ record, campus }: { record: QrRecord; campus: CampusData | null }) {
  return (
    <article className="sgn-board sgn-board--gate">
      <header className="sgn-board__head">
        <CampusLockup compact />
        <span className="sgn-status sgn-status--partial">
          <span className="sgn-status__dot" aria-hidden="true" />
          Proposed · verify gate details
        </span>
      </header>

      <div className="sgn-board__body sgn-gate-body">
        <div className="sgn-board__copy">
          <p className="sgn-kicker">Main campus access · Service road</p>
          <h2>Main Campus Gate</h2>
          <p className="sgn-sub">
            {campus?.shortName ?? 'PVPPCOE & Visual Arts'} · {campus?.address ?? 'Chunabhatti, Mumbai'}
          </p>

          <div className="sgn-gate-fields">
            <div>
              <span>Visitor hours</span>
              <strong>Needs campus verification</strong>
            </div>
            <div>
              <span>Entry protocol</span>
              <strong>Confirm security check-in rules on site</strong>
            </div>
            <div>
              <span>First aid &amp; help</span>
              <strong>Room 018 (Ground floor) · confirm reception point</strong>
            </div>
            <div>
              <span>Phone</span>
              <strong>{campus?.contact?.phone ?? 'Needs verification'}</strong>
            </div>
          </div>

          <div className="sgn-scan-line">
            <span className="sgn-scan-line__icon">
              <Icon name="qr" size={22} />
            </span>
            <span>
              <strong>Open the campus map before walking in</strong>
              <small>Shows Main Academic Block north entrance via verified gate plaza path.</small>
            </span>
          </div>
        </div>

        <QrPanel record={record} caption="Scan for gate & campus directory" dark />
      </div>

      <footer className="sgn-board__foot">
        <span>Gate checkpoint hours and security rules are placeholders · verify with campus office</span>
        <span>A3 landscape · Proposed</span>
      </footer>
    </article>
  )
}

function YouAreHereBoard({ record, campus }: { record: QrRecord; campus: CampusData | null }) {
  return (
    <article className="sgn-board sgn-board--yah">
      <header className="sgn-board__head">
        <CampusLockup compact />
        <span className="sgn-status sgn-status--partial">
          <span className="sgn-status__dot" aria-hidden="true" />
          Proposed orientation board
        </span>
      </header>

      <div className="sgn-yah-body">
        <div className="sgn-yah-map">
          {campus?.map.svg && <img src={publicUrl(campus.map.svg)} alt="Illustrated campus map" />}
          <span className="sgn-yah-pin">
            <Icon name="locate" size={13} />
            Proposed &ldquo;You Are Here&rdquo; pin — survey mounting point first
          </span>
        </div>

        <div className="sgn-yah-side">
          <p className="sgn-kicker">Campus overview</p>
          <h2>Campus Map</h2>
          <ul className="sgn-yah-legend">
            <li><i style={{ background: '#f7d86a', borderColor: '#d9822b' }} /> Academic buildings</li>
            <li><i style={{ background: '#b8d7a8', borderColor: '#4f8f3f' }} /> Sports turf &amp; green</li>
            <li><i style={{ background: '#d8e2ec', borderColor: '#5b7fa6' }} /> Parking (indicative)</li>
            <li><i style={{ background: '#e8dfc8', borderColor: '#b9ae93' }} /> Verified footpaths</li>
          </ul>
          <QrPanel record={record} caption="Scan for live search & floors" dark />
          <p className="sgn-yah-caveat">
            Stylised trace · not to scale. Orient the board to match viewer facing direction before adding a fixed
            &ldquo;You Are Here&rdquo; dot.
          </p>
        </div>
      </div>

      <footer className="sgn-board__foot">
        <span>Proposed Campus Map / You Are Here board · verify orientation and scale caveat on site</span>
        <span>A2 landscape · 594 × 420 mm</span>
      </footer>
    </article>
  )
}

const indoorSafetyPlates: Array<{
  code: string
  title: string
  detail: string
  size: string
  tone: 'access' | 'safe' | 'support'
  icon: SafetyIconName
}> = [
  {
    code: 'L1',
    title: 'Lift',
    detail: 'Verify floors served & dimensions',
    size: '300 × 300 mm',
    tone: 'access',
    icon: 'lift',
  },
  {
    code: 'L2',
    title: 'Staircase',
    detail: 'Not step-free · verify stair ID',
    size: '300 × 300 mm',
    tone: 'support',
    icon: 'stairs',
  },
  {
    code: 'L3',
    title: 'Washroom & Accessible WC',
    detail: 'Verify general vs accessible cubicles',
    size: '150 × 100 mm',
    tone: 'access',
    icon: 'accessible-wc',
  },
  {
    code: 'L4',
    title: 'First Aid',
    detail: 'Room 018 (Ground) · verify active desk',
    size: '300 × 300 mm',
    tone: 'safe',
    icon: 'first-aid',
  },
  {
    code: 'L5',
    title: 'Emergency Exit',
    detail: 'Proposed · verify fire escape strategy',
    size: '300 × 150 mm',
    tone: 'safe',
    icon: 'emergency-exit',
  },
  {
    code: 'L6',
    title: 'Accessibility / Step-free',
    detail: 'Proposed · survey ramps & thresholds',
    size: '400 × 200 mm',
    tone: 'access',
    icon: 'ramp',
  },
]

function IndoorSafetyBoard() {
  return (
    <article className="sgn-board sgn-board--safety-sheet">
      <header className="sgn-board__head">
        <CampusLockup compact />
        <span className="sgn-status sgn-status--partial">
          <span className="sgn-status__dot" aria-hidden="true" />
          Proposed indoor facility &amp; safety plates
        </span>
      </header>

      <div className="sgn-safety-head">
        <div>
          <p className="eyebrow">Indoor directional, facility &amp; safety set</p>
          <h2>Six mandatory indoor plates — unified with the green &amp; paper family</h2>
        </div>
        <a className="btn btn--ghost btn--small" href="?page=accessibility">
          <Icon name="accessibility" size={14} />
          Full 12-plate spec &amp; audit
        </a>
      </div>

      <div className="sgn-safety-grid">
        {indoorSafetyPlates.map((plate) => (
          <div className={`sgn-safety-plate sgn-safety-plate--${plate.tone}`} key={plate.code}>
            <div className="sgn-safety-plate__top">
              <span>{plate.code}</span>
              <span>{plate.size}</span>
            </div>
            <div className="sgn-safety-plate__mid">
              <SafetyIcon name={plate.icon} size={34} />
              <div>
                <strong>{plate.title}</strong>
                <small>{plate.detail}</small>
              </div>
            </div>
            <span className="sgn-safety-plate__foot">Proposed template · Needs campus verification</span>
          </div>
        ))}
      </div>

      <footer className="sgn-board__foot">
        <span>No campus exit, lift, ramp or accessible WC location is claimed without field survey</span>
        <span>A3 landscape spec sheet</span>
      </footer>
    </article>
  )
}

