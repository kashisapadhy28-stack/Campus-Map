import type { CampusData, IndoorData, NavigationData, QrRegistry } from '../types'
import { publicUrl } from '../hooks/useCampusData'
import { Icon } from './Icon'
import { QrImage } from './QrCard'
import { SafetyIcon, type SafetyIconName } from './SafetyIcon'
import '../styles/presentation.css'

interface PresentationPageProps {
  campus: CampusData | null
  indoor: IndoorData | null
  navigation: NavigationData | null
  registry: QrRegistry | null
}

const safetySet: Array<{ icon: SafetyIconName; label: string; group: string }> = [
  { icon: 'accessible-entrance', label: 'Accessible entry', group: 'Access' },
  { icon: 'ramp', label: 'Step-free ramp', group: 'Access' },
  { icon: 'lift', label: 'Passenger lift', group: 'Access' },
  { icon: 'accessible-wc', label: 'Accessible WC', group: 'Access' },
  { icon: 'washroom', label: 'Washroom', group: 'Access' },
  { icon: 'stairs', label: 'Stairs (not step-free)', group: 'Access' },
  { icon: 'first-aid', label: 'First aid', group: 'Safety' },
  { icon: 'fire', label: 'Fire point', group: 'Safety' },
  { icon: 'emergency-exit', label: 'Emergency exit', group: 'Safety' },
  { icon: 'assembly', label: 'Assembly point', group: 'Safety' },
  { icon: 'refuge', label: 'Refuge point', group: 'Safety' },
  { icon: 'help', label: 'Help point', group: 'Support' },
]

const signageSummary = [
  ['A', 'Building entrance', 'A2 portrait · 420 × 594 mm', 'Entrance plaza'],
  ['B', 'Floor directory', 'A3 portrait · 297 × 420 mm', 'Lift & stair lobby'],
  ['C', 'Room plate', '150 × 100 mm landscape', 'Latch-side wall'],
  ['D', 'Department board', 'A3 landscape · 420 × 297 mm', 'Dept reception'],
  ['E', 'Visitor kiosk', 'A2 landscape · 594 × 420 mm', 'Arrival plaza'],
  ['F', 'Fingerpost', '1,200 × 200 mm landscape', 'Campus junctions'],
  ['G', 'Regulatory plate', '200 × 200 mm square', 'Doors & zones'],
  ['H', 'Temporary event', 'A2 portrait · 420 × 594 mm', 'Event desks'],
  ['I', 'Parking sign (proposed)', '400 × 600 mm portrait', 'West & South P1/P2'],
  ['J', 'Gate info (proposed)', 'A3 landscape · 420 × 297 mm', 'Main gate cabin'],
  ['K', 'You Are Here (proposed)', 'A2 landscape · 594 × 420 mm', 'Central green'],
  ['L', 'Indoor safety/access (proposed)', '150×100 to 400×200 mm', 'Lifts, stairs, exits'],
]

const materialSchedule = [
  {
    zone: 'Outdoor permanent (E, F, I, J, K)',
    substrate: '4 mm aluminium composite (ACP) / 3 mm powder-coated aluminium',
    finish: 'UV-stabilised matte anti-glare overlaminate (zero glass glare over QR)',
    mounting: 'Twin galvanised posts (2,100 mm clear) or anti-tamper standoffs',
  },
  {
    zone: 'Building & department boards (A, D)',
    substrate: '3–5 mm matte cast acrylic with concealed rear print',
    finish: 'Matte satin face · 3 mm prepress bleed · 12–15 mm safe margins',
    mounting: 'Brushed stainless standoffs at 1,450–1,500 mm centre height',
  },
  {
    zone: 'Indoor plates & directories (B, C, G)',
    substrate: '2–3 mm matte acrylic, anodised aluminium or snap frame',
    finish: 'Non-reflective matte print · tactile/braille specified at fabrication',
    mounting: '1,450 mm centre beside door handle (never on moving door leaf)',
  },
  {
    zone: 'Emergency & safety plates (L)',
    substrate: 'Photoluminescent rigid PVC (for escape signs) / 3 mm matte acrylic',
    finish: 'High-contrast sRGB checked · fire-officer luminance grade check',
    mounting: 'Above/beside escape doors and 1,400–1,600 mm corridor mounts',
  },
]

export function PresentationPage({
  campus,
  indoor,
  navigation,
  registry,
}: PresentationPageProps) {
  const totalRooms = indoor?.floors.reduce((sum, floor) => sum + floor.roomCount, 0) ?? 146
  const pinnedRooms = indoor?.floors.reduce((sum, floor) => sum + floor.pinnedCount, 0) ?? 111
  const unpinnedRooms = totalRooms - pinnedRooms
  const verifiedRooms = indoor?.floors.reduce((sum, floor) => sum + floor.verifiedCount, 0) ?? 92
  const flaggedRooms = totalRooms - verifiedRooms
  const totalQr = registry?.counts.total ?? 161
  const visitorQr = registry?.records.find((record) => record.kind === 'campus') ?? null
  const roomQr = registry?.records.find((record) => record.roomId === 'second-216') ?? null
  const nodeCount = navigation?.nodes.length ?? 23
  const edgeCount = navigation?.edges.length ?? 23

  return (
    <div className="pres-page">
      <header className="pres-header">
        <a className="pres-header__brand" href="./">
          <span className="campus-mark">
            <Icon name="pin" size={20} />
          </span>
          <span>
            <span className="brand-kicker">QUASAR 5.0 · PS05 · Design &amp; Branding</span>
            <strong>VPPCOE&amp;VA Presentation Deck</strong>
          </span>
        </a>
        <nav className="pres-header__nav" aria-label="Presentation navigation">
          <a href="./">
            <Icon name="map" size={15} />
            Campus map
          </a>
          <a href="?page=brand">
            <Icon name="sparkle" size={15} />
            Brand kit
          </a>
          <a href="?page=signage">
            <Icon name="print" size={15} />
            Signage
          </a>
          <a href="?page=accessibility">
            <Icon name="accessibility" size={15} />
            Access &amp; safety
          </a>
          <a href="?page=qr">
            <Icon name="qr" size={15} />
            QR registry
          </a>
          <button type="button" className="btn btn--primary btn--small" onClick={() => window.print()}>
            <Icon name="print" size={15} />
            Export 15-board PDF
          </button>
        </nav>
      </header>

      <main className="pres-deck">
        {/* 01 · Project overview */}
        <section className="pres-board pres-board--cover" id="slide-01">
          <div className="pres-board__meta">
            <span>01 / 15 · Project overview</span>
            <span>QUASAR 5.0 · PS05 · Design &amp; Branding</span>
          </div>
          <div className="pres-cover-grid">
            <div className="pres-cover-copy">
              <p className="eyebrow">Vasantdada Patil Pratishthan&apos;s College of Engineering &amp; Visual Arts</p>
              <h1>VPPCOE&amp;VA — Complete Campus Branding &amp; Wayfinding System</h1>
              <p className="pres-lead">
                A unified environmental graphic, signage, cartographic and QR identification system for the
                Chunabhatti campus — uniting physical signs, seven architectural floor sheets and mobile wayfinding
                under one visual language.
              </p>
              <div className="pres-kpis">
                <div>
                  <strong>7</strong>
                  <span>Campus zones &amp; indoor floors</span>
                </div>
                <div>
                  <strong>12</strong>
                  <span>Physical signage sheets</span>
                </div>
                <div>
                  <strong>{totalQr}</strong>
                  <span>Audited QR deep links</span>
                </div>
                <div>
                  <strong>12</strong>
                  <span>Safety &amp; access pictograms</span>
                </div>
              </div>
            </div>
            <div className="pres-cover-panel">
              <span className="pres-cover-panel__tag">Central Design Concept</span>
              <blockquote>ONE CAMPUS. ONE IDENTITY. ONE WAYFINDING SYSTEM.</blockquote>
              <p>
                Built as a complete communication-design and physical wayfinding proposal supported by a live
                verification prototype — never asserting unsurveyed campus claims.
              </p>
            </div>
          </div>
        </section>

        {/* 02 · Problem statement */}
        <section className="pres-board" id="slide-02">
          <div className="pres-board__meta">
            <span>02 / 15 · Problem statement</span>
            <span>Why a unified campus identity &amp; wayfinding system is needed</span>
          </div>
          <div className="pres-head">
            <h2>A multi-discipline G+6 campus without one coherent wayfinding language</h2>
            <p>
              VPPCOE&amp;VA brings together Engineering, Visual Arts, Applied Art, administrative offices, workshops,
              sports facilities and parking across a dense urban site in Chunabhatti, Mumbai.
            </p>
          </div>
          <div className="pres-three-col">
            <article className="pres-card">
              <span className="pres-card__num">A</span>
              <h3>First-time visitor disorientation</h3>
              <p>
                Visitors arriving at the service-road gate must locate the right building, floor and office among
                multi-wing facilities without consistent outdoor directional landmarks.
              </p>
            </article>
            <article className="pres-card">
              <span className="pres-card__num">B</span>
              <h3>Dense indoor room numbering</h3>
              <p>
                Across seven floors of the Main Academic Block ({totalRooms} mapped spaces), workshops, labs,
                studios, library rooms and offices lack standardised door plates and floor directories.
              </p>
            </article>
            <article className="pres-card">
              <span className="pres-card__num">C</span>
              <h3>Disconnected physical &amp; digital touchpoints</h3>
              <p>
                Without shared typography, colour discipline, QR hierarchy and honest verification states, campus
                signs cannot connect visitors cleanly to room-level guidance.
              </p>
            </article>
          </div>
        </section>

        {/* 03 · Existing campus wayfinding challenges */}
        <section className="pres-board" id="slide-03">
          <div className="pres-board__meta">
            <span>03 / 15 · Existing campus wayfinding challenges</span>
            <span>Evidence audited from supplied satellite &amp; AICTE sheets</span>
          </div>
          <div className="pres-head">
            <h2>Honest audit of gaps in the available campus source material</h2>
            <p>
              Rather than fabricating missing paths or locations, the system surfaces every source gap as an explicit
              physical-verification requirement.
            </p>
          </div>
          <div className="pres-four-col">
            <article className="pres-stat-card">
              <strong>5 / 7</strong>
              <h3>Unconfirmed outdoor places</h3>
              <p>Padmabhushan, Sports Complex, Main Gate and both parking lots are partial or indicative.</p>
            </article>
            <article className="pres-stat-card">
              <strong>{unpinnedRooms} / {totalRooms}</strong>
              <h3>Unpinned indoor rooms</h3>
              <p>{unpinnedRooms} rooms lack readable plan labels; {flaggedRooms} room labels require site confirmation.</p>
            </article>
            <article className="pres-stat-card">
              <strong>10 / 42</strong>
              <h3>Verified outdoor pairs</h3>
              <p>Only 10 ordered journeys have verified walkways; 16 rely on indicative road loops; 16 lack links.</p>
            </article>
            <article className="pres-stat-card">
              <strong>0</strong>
              <h3>Surveyed safety &amp; access data</h3>
              <p>Step-free entrances, lifts, ramps, exits and assembly points remain unverified in source docs.</p>
            </article>
          </div>
        </section>

        {/* 04 · Design concept */}
        <section className="pres-board pres-board--pine" id="slide-04">
          <div className="pres-board__meta">
            <span>04 / 15 · Design concept</span>
            <span>Core design philosophy</span>
          </div>
          <div className="pres-manifesto">
            <p className="pres-manifesto__kicker">Central Principle</p>
            <h2>ONE CAMPUS. ONE IDENTITY. ONE WAYFINDING SYSTEM.</h2>
            <div className="pres-manifesto__pillars">
              <div>
                <span>01 · Physical-first legibility</span>
                <p>Large Fraunces titles, clear hierarchy and pictograms guide visitors even without a smartphone.</p>
              </div>
              <div>
                <span>02 · Honest information design</span>
                <p>Verified facts sit cleanly beside explicit &ldquo;Needs campus verification&rdquo; strips — never guesses.</p>
              </div>
              <div>
                <span>03 · Seamless QR continuity</span>
                <p>Every entrance board, floor directory and door plate opens the exact matching map record.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 05 · Brand identity system */}
        <section className="pres-board" id="slide-05">
          <div className="pres-board__meta">
            <span>05 / 15 · Brand identity system</span>
            <span>Proposed visual grammar · awaiting institutional approval</span>
          </div>
          <div className="pres-split">
            <div>
              <p className="eyebrow">Logo, palette &amp; typography</p>
              <h2>Disciplined campus green, warm paper and signal amber</h2>
              <p className="pres-body">
                An original navigator mark pairs with Fraunces (destination names) and Plus Jakarta Sans (clear
                instructions). All text combinations meet WCAG AA/AAA contrast in sRGB. No official college logo
                was supplied; a dedicated co-branding clear-space slot preserves room for it.
              </p>
              <div className="pres-swatches">
                <span style={{ background: '#1F5A40', color: '#FFFDF8' }}>#1F5A40<small>Campus Green</small></span>
                <span style={{ background: '#143D2C', color: '#FFFDF8' }}>#143D2C<small>Deep Pine</small></span>
                <span style={{ background: '#E5A13C', color: '#1F2D26' }}>#E5A13C<small>Signal Amber</small></span>
                <span style={{ background: '#FFFDF8', color: '#1F2D26', border: '1px solid #d5cbb8' }}>#FFFDF8<small>Warm Paper</small></span>
                <span style={{ background: '#1F4E79', color: '#FFFDF8' }}>#1F4E79<small>Access Blue</small></span>
                <span style={{ background: '#A32A22', color: '#FFFDF8' }}>#A32A22<small>Safety Red</small></span>
              </div>
            </div>
            <div className="pres-brand-visual">
              <div className="pres-brand-tile pres-brand-tile--paper">
                <img src={publicUrl('brand/navigator-lockup.svg')} alt="Campus Navigator primary lockup" />
              </div>
              <div className="pres-brand-tile pres-brand-tile--pine">
                <img src={publicUrl('brand/navigator-lockup-reversed.svg')} alt="Campus Navigator reversed lockup" />
              </div>
            </div>
          </div>
        </section>

        {/* 06 · Outdoor campus map */}
        <section className="pres-board" id="slide-06">
          <div className="pres-board__meta">
            <span>06 / 15 · Outdoor campus map</span>
            <span>{campus?.map.viewBox ?? '1600 × 1000'} SVG trace · Not to scale</span>
          </div>
          <div className="pres-split">
            <div className="pres-figure">
              <img src={publicUrl('campus-map.svg')} alt="Illustrated outdoor campus map" />
            </div>
            <div>
              <p className="eyebrow">Cartographic system</p>
              <h2>Illustrated campus footprint layer</h2>
              <ul className="pres-list">
                <li><strong>7 clickable campus places:</strong> Main Academic Block, Padmabhushan, Sports Complex, Turf, West &amp; South Parking, Main Gate.</li>
                <li><strong>Consistent category filtering:</strong> Academic, Sports, Parking and Gate chips filter map footprints, directory cards and search together.</li>
                <li><strong>Building-level facility index:</strong> Library, Canteen, Computer Centre, First Aid, Seminar Hall and Drawing Hall open dedicated panels without inventing outdoor pins.</li>
                <li><strong>Explicit honesty:</strong> Footprints remain a stylised satellite trace, never presented as a CAD survey.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 07 · Indoor floor maps */}
        <section className="pres-board" id="slide-07">
          <div className="pres-board__meta">
            <span>07 / 15 · Indoor floor maps</span>
            <span>Ground to Sixth floor · {totalRooms} room records</span>
          </div>
          <div className="pres-split">
            <div>
              <p className="eyebrow">Architectural scan preservation</p>
              <h2>Seven interactive floor sheets from the AICTE plan</h2>
              <ul className="pres-list">
                <li><strong>Source-faithful crops:</strong> Original walls, corridors, stairs and lifts from the 2017 AICTE completion plan are never redrawn.</li>
                <li><strong>{pinnedRooms} label-anchored room pins:</strong> Colour-coded by function (classroom, lab, workshop/studio, office, amenity).</li>
                <li><strong>{unpinnedRooms} unpinned rooms kept honest:</strong> Searchable in the floor directory with &ldquo;Position not pinned&rdquo; — zero fabricated pins.</li>
                <li><strong>No fake indoor routing:</strong> Labelled &ldquo;Corridor navigation unavailable · room identification only&rdquo;.</li>
              </ul>
            </div>
            <div className="pres-figure pres-figure--floor">
              <img src={publicUrl('maps/floor-second.svg')} alt="Second floor architectural scan with room pins" />
              <span>Sample sheet: Second floor (Seminar Hall 216 &amp; laboratories)</span>
            </div>
          </div>
        </section>

        {/* 08 · Smart search and navigation workflow */}
        <section className="pres-board" id="slide-08">
          <div className="pres-board__meta">
            <span>08 / 15 · Smart search &amp; navigation workflow</span>
            <span>{nodeCount} routing nodes · {edgeCount} path segments</span>
          </div>
          <div className="pres-head">
            <h2>Clear handoff from search query to verified outdoor arrival</h2>
            <p>
              Visitors search across buildings, rooms, facilities and departments in one place, then receive an honest
              outdoor route that stops at the building entrance when indoor corridor geometry is absent.
            </p>
          </div>
          <div className="pres-flow">
            <div className="pres-flow__step">
              <span>01</span>
              <h3>Unified Discovery</h3>
              <p>Matches 7 places, {totalRooms} rooms, 6 facilities &amp; 3 departments (<code>?mode=directions&amp;to=library</code>).</p>
            </div>
            <div className="pres-flow__step">
              <span>02</span>
              <h3>Verified Graph</h3>
              <p>Uses 15 verified walkways first; keeps 8 indicative loop segments opt-in only.</p>
            </div>
            <div className="pres-flow__step">
              <span>03</span>
              <h3>Honest Failure</h3>
              <p>Unconnected pairs show why no path exists instead of inventing south-campus shortcuts.</p>
            </div>
            <div className="pres-flow__step">
              <span>04</span>
              <h3>Indoor Handoff</h3>
              <p>Directs visitors to physical lobby boards, reception and the floor directory.</p>
            </div>
          </div>
        </section>

        {/* 09 · QR identification system */}
        <section className="pres-board" id="slide-09">
          <div className="pres-board__meta">
            <span>09 / 15 · QR identification system</span>
            <span>{totalQr} deterministic records · 3,077 automated checks</span>
          </div>
          <div className="pres-split">
            <div>
              <p className="eyebrow">Zero guesswork deep linking</p>
              <h2>One destination, one permanent QR code</h2>
              <ul className="pres-list">
                <li><strong>Complete hierarchy:</strong> 1 Visitor map + 7 Buildings + 7 Floors + {totalRooms} Rooms = {totalQr} records.</li>
                <li><strong>Artwork standard:</strong> Deep Pine (<code>#143D2C</code>) modules on Warm Paper (<code>#FFFDF8</code>), M-level error correction, 4-module quiet zone, minimum 30 × 30 mm print width.</li>
                <li><strong>Full decode audit:</strong> Verified by <code>jsQR</code> (<code>docs/qr-audit-report.csv</code>) with zero duplicates and explicit invalid-ID handling.</li>
                <li><strong>Production guard:</strong> Dev builds remain labelled localhost-only until <code>npm run qr:build:prod -- --base https://...</code> runs with the live campus domain.</li>
              </ul>
            </div>
            <div className="pres-qr-showcase">
              {visitorQr && (
                <div className="pres-qr-card">
                  <QrImage record={visitorQr} eager />
                  <strong>Visitor Campus Map</strong>
                  <code>{visitorQr.path}</code>
                </div>
              )}
              {roomQr && (
                <div className="pres-qr-card">
                  <QrImage record={roomQr} eager />
                  <strong>Seminar Hall 216</strong>
                  <code>{roomQr.path}</code>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 10 · Complete physical signage family */}
        <section className="pres-board" id="slide-10">
          <div className="pres-board__meta">
            <span>10 / 15 · Complete physical signage family</span>
            <span>12 print-ready CSS sheets covering all 15 outdoor &amp; indoor categories</span>
          </div>
          <div className="pres-head">
            <h2>Coordinated board hierarchy from campus gate to classroom door</h2>
          </div>
          <div className="pres-signage-table-wrap">
            <table className="pres-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Signage type</th>
                  <th>Declared physical size</th>
                  <th>Placement</th>
                </tr>
              </thead>
              <tbody>
                {signageSummary.map(([id, name, size, place]) => (
                  <tr key={id}>
                    <td><span className="pres-badge">{id}</span></td>
                    <td>{name}</td>
                    <td>{size}</td>
                    <td>{place}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 11 · Accessibility and safety graphics */}
        <section className="pres-board" id="slide-11">
          <div className="pres-board__meta">
            <span>11 / 15 · Accessibility &amp; safety graphics</span>
            <span>12 original pictograms · Proposed templates only</span>
          </div>
          <div className="pres-head">
            <h2>Unified safety &amp; inclusive-access pictogram system</h2>
            <p>
              Separates Access Blue (<code>#1F4E79</code>), Safe Green (<code>#1F5A40</code>), Safety Red (<code>#A32A22</code>) and Support neutral
              tones. Every sign template remains clearly marked <strong>Needs campus verification</strong> until surveyed.
            </p>
          </div>
          <div className="pres-pictogram-grid">
            {safetySet.map((item) => (
              <div className="pres-picto" key={item.icon}>
                <SafetyIcon name={item.icon} size={26} />
                <strong>{item.label}</strong>
                <span>{item.group}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 12 · Conceptual campus mockups */}
        <section className="pres-board" id="slide-12">
          <div className="pres-board__meta">
            <span>12 / 15 · Conceptual campus mockups</span>
            <span>9 architectural elevation scenes · No site photographs supplied</span>
          </div>
          <div className="pres-head">
            <h2>Nine architectural placement elevations with human scale</h2>
            <p>
              Because no site photographs were supplied, <code>?page=signage#mockups</code> presents nine clearly labelled
              architectural elevations with a 1,680 mm standing scale figure, mounting datums and real board layouts.
            </p>
          </div>
          <div className="pres-three-col">
            <div className="pres-card">
              <h3>Outdoor arrival (01–04, 09)</h3>
              <p>Main campus entrance gate, Main Academic north doors, twin-post directional fingerpost, visitor plaza kiosk and You-Are-Here lectern.</p>
            </div>
            <div className="pres-card">
              <h3>Indoor circulation (05–08)</h3>
              <p>Second-floor lift lobby directory, Seminar Hall 216 latch-side door plate, Visual Arts reception board and Lift &amp; Staircase landing plates.</p>
            </div>
            <div className="pres-card">
              <h3>Honest presentation rule</h3>
              <p>Every mockup carries a visible conceptual label — never misrepresenting simulated elevations as installed campus photography.</p>
            </div>
          </div>
        </section>

        {/* 13 · Material and installation recommendations */}
        <section className="pres-board" id="slide-13">
          <div className="pres-board__meta">
            <span>13 / 15 · Material &amp; installation recommendations</span>
            <span>Fabrication, prepress &amp; mounting specifications</span>
          </div>
          <div className="pres-head">
            <h2>Durable exterior &amp; anti-glare indoor fabrication spec</h2>
          </div>
          <div className="pres-signage-table-wrap">
            <table className="pres-table">
              <thead>
                <tr>
                  <th>Signage group</th>
                  <th>Recommended material</th>
                  <th>Finish &amp; prepress</th>
                  <th>Mounting method</th>
                </tr>
              </thead>
              <tbody>
                {materialSchedule.map((row) => (
                  <tr key={row.zone}>
                    <td><strong>{row.zone}</strong></td>
                    <td>{row.substrate}</td>
                    <td>{row.finish}</td>
                    <td>{row.mounting}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 14 · Current limitations and verification requirements */}
        <section className="pres-board" id="slide-14">
          <div className="pres-board__meta">
            <span>14 / 15 · Current limitations &amp; verification requirements</span>
            <span>Pre-fabrication field survey checklist</span>
          </div>
          <div className="pres-head">
            <h2>What must be confirmed on campus before fabrication</h2>
          </div>
          <div className="pres-two-col">
            <ul className="pres-list">
              <li><strong>Branding &amp; media:</strong> Official PVPPCOE&amp;VA logo/seal files, formal palette approval and real campus photography.</li>
              <li><strong>Outdoor geometry:</strong> Survey south-campus footpaths, loop-road pedestrian rules, building entrances, parking bay allocations and exact scale.</li>
              <li><strong>Indoor architecture:</strong> Confirm {flaggedRooms} flagged room labels, inspect {unpinnedRooms} unpinned rooms and record corridor/stair/lift topology.</li>
            </ul>
            <ul className="pres-list">
              <li><strong>Accessibility &amp; fire safety:</strong> Survey step-free thresholds, ramp gradients, accessible washrooms, escape doors and assembly points (<code>?page=accessibility#a11y-audit</code>).</li>
              <li><strong>QR production domain:</strong> Re-run <code>npm run qr:build:prod -- --base https://...</code> with the deployed domain before printing any board.</li>
              <li><strong>Physical proofing:</strong> Print prepress CMYK/bleed proofs, inspect glare under campus lighting and test phone scan distance (300–500 mm).</li>
            </ul>
          </div>
        </section>

        {/* 15 · Expected campus experience improvements */}
        <section className="pres-board pres-board--closing" id="slide-15">
          <div className="pres-board__meta">
            <span>15 / 15 · Expected campus experience improvements</span>
            <span>Impact for visitors, students, staff &amp; campus operations</span>
          </div>
          <div className="pres-head">
            <h2>From ad-hoc directions to one cohesive, trustworthy campus experience</h2>
          </div>
          <div className="pres-three-col">
            <article className="pres-card">
              <h3>For first-time visitors &amp; parents</h3>
              <p>Immediate orientation at the gate kiosk, clear building names and one-scan access to campus facilities and contacts.</p>
            </article>
            <article className="pres-card">
              <h3>For students &amp; exam candidates</h3>
              <p>Standardised 150×100 mm room plates and seven searchable floor directories eliminate last-minute confusion across 146 rooms.</p>
            </article>
            <article className="pres-card">
              <h3>For campus administration</h3>
              <p>Modular board templates, a documented brand kit and an audited 161-code QR system ready to roll out as field surveys complete.</p>
            </article>
          </div>
          <div className="pres-closing-foot">
            <strong>ONE CAMPUS. ONE IDENTITY. ONE WAYFINDING SYSTEM.</strong>
            <span>VPPCOE&amp;VA · QUASAR 5.0 · PS05</span>
          </div>
        </section>
      </main>
    </div>
  )
}
