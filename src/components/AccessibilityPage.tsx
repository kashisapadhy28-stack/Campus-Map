import { Icon } from './Icon'
import { SafetyIcon, type SafetyIconName } from './SafetyIcon'
import '../styles/accessibility.css'

type SignTone = 'access' | 'safe' | 'fire' | 'support'
type SignShape = 'wide' | 'square' | 'plate'

interface SignTemplate {
  code: string
  name: string
  format: string
  shape: SignShape
  tone: SignTone
  icon: SafetyIconName
  title: string
  line2: string
  arrow?: 'left' | 'right'
  placement: string
  evidence: string
}

const pictograms: Array<{
  name: SafetyIconName
  label: string
  meaning: string
  group: 'Access' | 'Safety' | 'Support'
}> = [
  {
    name: 'accessible-entrance',
    label: 'Accessible entrance',
    meaning: 'Step-free entrance with a level threshold.',
    group: 'Access',
  },
  {
    name: 'ramp',
    label: 'Ramp / step-free route',
    meaning: 'Ramped route, handrails where the rise requires them.',
    group: 'Access',
  },
  {
    name: 'lift',
    label: 'Lift',
    meaning: 'Passenger lift suitable for a wheelchair user.',
    group: 'Access',
  },
  {
    name: 'accessible-wc',
    label: 'Accessible washroom',
    meaning: 'Wheelchair-accessible toilet with a transfer space.',
    group: 'Access',
  },
  {
    name: 'washroom',
    label: 'Washroom',
    meaning: 'General washroom direction, not an accessible cubicle.',
    group: 'Access',
  },
  {
    name: 'stairs',
    label: 'Stairs',
    meaning: 'Stair route. Explicitly not step-free.',
    group: 'Access',
  },
  {
    name: 'first-aid',
    label: 'First aid',
    meaning: 'First-aid point or a trained responder.',
    group: 'Safety',
  },
  {
    name: 'fire',
    label: 'Fire equipment',
    meaning: 'Alarm call point or extinguisher location.',
    group: 'Safety',
  },
  {
    name: 'emergency-exit',
    label: 'Emergency exit',
    meaning: 'Escape route shown with its direction of travel.',
    group: 'Safety',
  },
  {
    name: 'assembly',
    label: 'Assembly point',
    meaning: 'External muster area used after evacuation.',
    group: 'Safety',
  },
  {
    name: 'refuge',
    label: 'Refuge point',
    meaning: 'Temporary safe area for assisted evacuation.',
    group: 'Safety',
  },
  {
    name: 'help',
    label: 'Help point',
    meaning: 'Staffed reception, security or emergency phone.',
    group: 'Support',
  },
]

const templates: SignTemplate[] = [
  {
    code: 'A-01',
    name: 'Accessible entrance',
    format: '600 × 300 mm',
    shape: 'wide',
    tone: 'access',
    icon: 'accessible-entrance',
    title: 'Accessible entrance',
    line2: 'Step-free · level access',
    placement: 'At the surveyed step-free entrance, visible from the approach path.',
    evidence: 'Entrance ID, door width, threshold, gradient and door pressure.',
  },
  {
    code: 'A-02',
    name: 'Step-free route',
    format: '400 × 200 mm',
    shape: 'wide',
    tone: 'access',
    icon: 'ramp',
    title: 'Step-free route',
    line2: 'Follow to lift and reception',
    arrow: 'right',
    placement: 'At the junction where the step-free route leaves the main corridor.',
    evidence: 'A continuous surveyed route with no steps, measured at every turn.',
  },
  {
    code: 'A-03',
    name: 'Lift',
    format: '300 × 300 mm',
    shape: 'square',
    tone: 'access',
    icon: 'lift',
    title: 'Lift',
    line2: 'All floors · priority use',
    placement: 'Lift lobby, visible from the corridor and the stair landing.',
    evidence: 'Lift location, platform size, door width, braille and audible announcement.',
  },
  {
    code: 'S-01',
    name: 'First aid',
    format: '300 × 300 mm',
    shape: 'square',
    tone: 'safe',
    icon: 'first-aid',
    title: 'First aid',
    line2: 'Reception can call a responder',
    placement: 'Reception, first-aid room or the agreed responder point.',
    evidence: 'Named first-aid room, equipment list and trained responder rota.',
  },
  {
    code: 'A-04',
    name: 'Accessible washroom',
    format: '150 × 100 mm',
    shape: 'plate',
    tone: 'access',
    icon: 'accessible-wc',
    title: 'Accessible WC',
    line2: 'Transfer space · alarm cord',
    placement: 'Beside the door, 1,400–1,600 mm to centre, 150 mm from the frame.',
    evidence: 'Room ID, door width, transfer space, grab rails and alarm cord.',
  },
  {
    code: 'A-05',
    name: 'Staircase',
    format: '300 × 300 mm',
    shape: 'square',
    tone: 'support',
    icon: 'stairs',
    title: 'Stairs',
    line2: 'Not step-free · follow lift sign for step-free access',
    placement: 'Stair landing and corridor junction beside each stairwell door.',
    evidence: 'Stair ID, floors served, handrail continuity, riser contrast nosings.',
  },
  {
    code: 'A-06',
    name: 'General washroom',
    format: '150 × 100 mm',
    shape: 'plate',
    tone: 'support',
    icon: 'washroom',
    title: 'Washroom',
    line2: 'Standard cubicle · see floor directory for accessible WC',
    placement: 'Wall beside washroom lobby door, 1,400–1,600 mm to centre.',
    evidence: 'Floor and wing ID from physical check; nearest accessible WC.',
  },
  {
    code: 'S-02',
    name: 'Emergency exit',
    format: '300 × 150 mm',
    shape: 'wide',
    tone: 'safe',
    icon: 'emergency-exit',
    title: 'Emergency exit',
    line2: 'Keep clear · do not obstruct',
    arrow: 'right',
    placement: 'Above or beside every surveyed escape door, on the escape side.',
    evidence: 'Fire strategy, door swing, clear width and the final exit it serves.',
  },
  {
    code: 'S-03',
    name: 'Assembly point',
    format: '400 × 400 mm',
    shape: 'square',
    tone: 'safe',
    icon: 'assembly',
    title: 'Assembly point',
    line2: 'Muster here after evacuation',
    placement: 'At the surveyed external muster area, clear of the building and appliances.',
    evidence: 'Assembly area location, capacity, surface and route from each final exit.',
  },
  {
    code: 'S-04',
    name: 'Refuge point',
    format: '300 × 300 mm',
    shape: 'square',
    tone: 'safe',
    icon: 'refuge',
    title: 'Refuge point',
    line2: 'Assisted evacuation',
    placement: 'Stair lobby or protected area agreed with the campus fire officer.',
    evidence: 'Fire-engineered refuge location, two-way communication and rescue plan.',
  },
  {
    code: 'F-01',
    name: 'Fire point',
    format: '200 × 200 mm',
    shape: 'square',
    tone: 'fire',
    icon: 'fire',
    title: 'Fire point',
    line2: 'Alarm · extinguisher',
    placement: 'At each surveyed fire point, never hidden behind a door or furniture.',
    evidence: 'Equipment type, servicing date and location schedule from the fire officer.',
  },
  {
    code: 'H-01',
    name: 'Help point',
    format: '300 × 300 mm',
    shape: 'square',
    tone: 'support',
    icon: 'help',
    title: 'Help point',
    line2: 'Reception · security',
    placement: 'Main gate, reception and lift lobby, at an accessible counter height.',
    evidence: 'Staffed hours, emergency contact number and a lowered counter check.',
  },
]

const principles = [
  {
    n: '01',
    title: 'Legible before clever',
    body: 'Sentence-case text, one instruction per line and a cap height sized to the viewing distance. No decorative type on a safety sign.',
  },
  {
    n: '02',
    title: 'Contrast you can measure',
    body: 'At least 4.5:1 for text and 3:1 for pictograms and arrows. Colour never carries meaning alone; every colour is paired with a symbol and a word.',
  },
  {
    n: '03',
    title: 'Two channels, always',
    body: 'Printed label, pictogram and arrow first; QR and audio second. A visitor without a phone, or who cannot scan, must still find the room.',
  },
  {
    n: '04',
    title: 'Reachable and tactile',
    body: 'Door plates at 1,400–1,600 mm to centre, 150 mm from the frame. Tactile characters and braille are specified for fabrication, not simulated in this prototype.',
  },
  {
    n: '05',
    title: 'Calm in an emergency',
    body: 'Escape signs share one arrow logic, point to the nearest final exit and stay visible in low light. The photoluminescent class is set by the fire officer.',
  },
  {
    n: '06',
    title: 'Honest where data is missing',
    body: 'A blank location field is safer than a guessed one. Every unsurveyed route on this page says “Needs campus verification” instead of implying a location.',
  },
]

const sizeRules = [
  {
    sign: 'Door plate',
    format: '150 × 100 mm',
    text: '12–18 mm',
    distance: '1–2 m',
    height: '1,400–1,600 mm',
  },
  {
    sign: 'Wall directional',
    format: '300 × 150 mm',
    text: '20–30 mm',
    distance: '4–6 m',
    height: '1,400–1,600 mm',
  },
  {
    sign: 'Lift lobby',
    format: '300 × 300 mm',
    text: '20–25 mm',
    distance: '3–5 m',
    height: '1,500 mm',
  },
  {
    sign: 'Entrance board',
    format: '600 × 300 mm',
    text: '25–40 mm',
    distance: '3–6 m',
    height: '1,400–1,600 mm',
  },
  {
    sign: 'Overhead directional',
    format: '600 × 200 mm',
    text: '40–60 mm',
    distance: '8–12 m',
    height: '2,000–2,200 mm',
  },
  {
    sign: 'Assembly point',
    format: '400 × 400 mm',
    text: '30–40 mm',
    distance: '6–8 m',
    height: '1,800–2,000 mm',
  },
]

const auditItems = [
  {
    check: 'Step-free entrance',
    record: 'Building ID, door width, threshold, gradient and door pressure.',
  },
  {
    check: 'Level changes',
    record: 'Lift or ramp ID, platform size, handrails and turning space.',
  },
  {
    check: 'Accessible washroom',
    record: 'Room ID, door width, transfer space, grab rails and alarm cord.',
  },
  {
    check: 'Escape routes',
    record: 'Final exit ID, door swing, clear width, obstructions and existing signage.',
  },
  {
    check: 'Assembly points',
    record: 'Location, capacity, surface and the route from each final exit.',
  },
  {
    check: 'Refuge points',
    record: 'Fire-engineered location, two-way communication and rescue plan.',
  },
  {
    check: 'Alarm and alerts',
    record: 'Audible and visual coverage, hearing loop and vibrating alerts.',
  },
  {
    check: 'Tactile routes',
    record: 'Continuous route, tactile paving, colour contrast and lighting levels.',
  },
  {
    check: 'Parking and drop-off',
    record: 'Bay count, dimensions, kerb ramp and the step-free route to the entrance.',
  },
  {
    check: 'Existing sign inventory',
    record: 'Photo, location, condition, duplicates and conflicting messages.',
  },
]

function toneLabel(tone: SignTone) {
  if (tone === 'access') return 'Access'
  if (tone === 'safe') return 'Safe condition'
  if (tone === 'fire') return 'Fire equipment'
  return 'Help'
}

function SafetySign({ sign }: { sign: SignTemplate }) {
  return (
    <div className={`a11y-sign a11y-sign--${sign.tone} a11y-sign--${sign.shape}`}>
      <div className="a11y-sign__top">
        <span>{sign.code}</span>
        <span>Proposed</span>
      </div>
      <div className="a11y-sign__main">
        <SafetyIcon name={sign.icon} className="a11y-sign__icon" />
        <div className="a11y-sign__copy">
          <strong>{sign.title}</strong>
          <span>{sign.line2}</span>
        </div>
        {sign.arrow && (
          <span className={`a11y-sign__arrow a11y-sign__arrow--${sign.arrow}`} aria-hidden="true">
            {sign.arrow === 'right' ? '→' : '←'}
          </span>
        )}
      </div>
      <div className="a11y-sign__foot">Location to be surveyed · {sign.format}</div>
    </div>
  )
}

export function AccessibilityPage() {
  return (
    <div className="signage-page a11y-page">
      <header className="signage-page__header">
        <a className="signage-page__brand" href="./">
          <span className="campus-mark">
            <Icon name="pin" size={20} />
          </span>
          <span>
            <span className="brand-kicker">PVPPCOE · Proposed system</span>
            <strong>Accessible campus wayfinding</strong>
          </span>
        </a>
        <nav className="signage-page__nav" aria-label="Accessibility tools">
          <a href="./">
            <Icon name="map" size={15} />
            Campus map
          </a>
          <a href="?page=qr">
            <Icon name="qr" size={15} />
            QR registry
          </a>
          <a href="?page=signage">
            <Icon name="print" size={15} />
            Signage family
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
            Print A4 checklist
          </button>
        </nav>
      </header>

      <main>
        <div className="a11y-print-head">
          <span className="a11y-print-head__brand">PVPPCOE Campus Navigator</span>
          <h1>Accessibility &amp; safety field audit</h1>
          <p>
            Proposed design templates — no locations verified. Record evidence for every row before a sign is
            fabricated or a location is added to the campus map.
          </p>
          <div className="a11y-print-head__fields">
            <span>Date ____________</span>
            <span>Surveyor ____________</span>
            <span>Building ____________</span>
          </div>
        </div>

        <section className="a11y-intro">
          <div>
            <p className="eyebrow">Inclusive wayfinding · Proposal only</p>
            <h1>
              A campus
              <br />
              everyone can read.
            </h1>
            <p>
              A proposed accessibility and safety sign system for PVPPCOE, drawn to the same green, amber and warm
              paper language as the QR family. Pictograms, templates, sizes and an audit checklist are ready. Campus
              locations are not: no step-free entrance, lift, accessible washroom, refuge or assembly point has been
              surveyed, so every location field stays deliberately blank.
            </p>
            <div className="a11y-intro__actions">
              <a className="btn btn--primary" href="#a11y-signs">
                <Icon name="layers" size={16} />
                View the sign templates
              </a>
              <a className="btn btn--ghost" href="#a11y-audit">
                <Icon name="check" size={16} />
                Open the audit checklist
              </a>
            </div>
          </div>
          <div className="a11y-intro__stats">
            <div>
              <strong>{pictograms.length}</strong>
              <span>pictograms</span>
            </div>
            <div>
              <strong>{templates.length}</strong>
              <span>sign templates</span>
            </div>
            <div>
              <strong>0</strong>
              <span>surveyed locations</span>
            </div>
            <div>
              <strong>{auditItems.length}</strong>
              <span>audit checks</span>
            </div>
          </div>
        </section>

        <div className="a11y-status" role="status">
          <span className="a11y-status__icon">
            <Icon name="warning" size={19} />
          </span>
          <div>
            <strong>Proposed design templates — campus verification required</strong>
            <p>
              This page shows what the signs should look like and how they should be specified. It does not assert
              that any accessible entrance, lift, washroom, refuge or assembly point exists at a named place. Those
              claims wait for a measured, photographed audit recorded in the campus data.
            </p>
          </div>
        </div>

        <section className="a11y-section a11y-section--principles" aria-labelledby="a11y-principles-title">
          <div className="sgn-section-head">
            <div>
              <p className="eyebrow">Design principles</p>
              <h2 id="a11y-principles-title">Six rules before a single sign is made</h2>
            </div>
            <p>
              Accessibility is not a badge added at the end. These rules decide type size, contrast, mounting height
              and what happens when the data is incomplete.
            </p>
          </div>
          <div className="a11y-principles">
            {principles.map((principle) => (
              <article className="a11y-principle" key={principle.n}>
                <span className="a11y-principle__n">{principle.n}</span>
                <h3>{principle.title}</h3>
                <p>{principle.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="a11y-section a11y-section--pictograms" aria-labelledby="a11y-pictograms-title">
          <div className="sgn-section-head">
            <div>
              <p className="eyebrow">Pictogram set</p>
              <h2 id="a11y-pictograms-title">One drawing, one meaning</h2>
            </div>
            <p>
              Original pictograms drawn for this project at a single 32-unit grid, 1.9-unit stroke. They are
              simplified for print, not traced from a certified ISO 7010 set.
            </p>
          </div>
          <div className="a11y-pictograms">
            {pictograms.map((pictogram) => (
              <article className="a11y-pictogram" key={pictogram.name}>
                <span className="a11y-pictogram__art">
                  <SafetyIcon name={pictogram.name} size={38} />
                </span>
                <div>
                  <span className="a11y-pictogram__group">{pictogram.group}</span>
                  <h3>{pictogram.label}</h3>
                  <p>{pictogram.meaning}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="a11y-caption">
            Functional colours sit outside the core brand palette: deep blue for access, campus green for safe
            condition, functional red for fire equipment and deep green for help. The final scheme, including
            photoluminescent class and arrow direction, must be approved by the campus fire officer and a local
            access consultant.
          </p>
        </section>

        <section className="a11y-section a11y-section--signs" id="a11y-signs" aria-labelledby="a11y-signs-title">
          <div className="sgn-section-head">
            <div>
              <p className="eyebrow">Sign templates</p>
              <h2 id="a11y-signs-title">Twelve signs, no invented addresses</h2>
            </div>
            <p>
              Each template carries its own dimensions, proposed placement and the evidence needed before it can be
              mounted. The footer on every board says the location is still to be surveyed.
            </p>
          </div>

          <div className="a11y-sign-grid">
            {templates.map((sign) => (
              <article className="a11y-sign-card" key={sign.code}>
                <div className="a11y-sign-card__stage">
                  <SafetySign sign={sign} />
                </div>
                <div className="a11y-sign-card__meta">
                  <div className="a11y-sign-card__head">
                    <span className={`a11y-tone a11y-tone--${sign.tone}`}>{toneLabel(sign.tone)}</span>
                    <span className="a11y-format">{sign.format}</span>
                  </div>
                  <h3>{sign.name}</h3>
                  <dl>
                    <div>
                      <dt>Proposed placement</dt>
                      <dd>{sign.placement}</dd>
                    </div>
                    <div>
                      <dt>Evidence required</dt>
                      <dd>{sign.evidence}</dd>
                    </div>
                  </dl>
                  <span className="a11y-verify">
                    <Icon name="warning" size={13} />
                    Needs campus verification
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="a11y-section a11y-section--rules" aria-labelledby="a11y-rules-title">
          <div className="sgn-section-head">
            <div>
              <p className="eyebrow">Specification</p>
              <h2 id="a11y-rules-title">Size, distance and mounting</h2>
            </div>
            <p>
              A sign is only legible if its type matches the distance at which it is read. These are design targets
              for the prototype, not a compliance certificate.
            </p>
          </div>

          <div className="a11y-rules">
            <div className="sgn-table-wrap">
              <table className="sgn-table a11y-table">
                <thead>
                  <tr>
                    <th>Sign</th>
                    <th>Format</th>
                    <th>Text cap height</th>
                    <th>Read at</th>
                    <th>Mounting height</th>
                  </tr>
                </thead>
                <tbody>
                  {sizeRules.map((rule) => (
                    <tr key={rule.sign}>
                      <td>{rule.sign}</td>
                      <td>{rule.format}</td>
                      <td>{rule.text}</td>
                      <td>{rule.distance}</td>
                      <td>{rule.height}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="a11y-spec-notes">
              <div>
                <h3>Tactile and braille</h3>
                <p>
                  Raised characters at 1–1.5 mm, sans serif, with braille produced by a specialist. Place the plate
                  150 mm from the door frame on the latch side. This prototype cannot simulate or verify either.
                </p>
              </div>
              <div>
                <h3>Emergency visibility</h3>
                <p>
                  Escape and assembly signs are specified for photoluminescent material and consistent directional
                  arrows. The class, the wording and the refuge strategy belong to the fire officer, not the brand.
                </p>
              </div>
              <div>
                <h3>Contrast values</h3>
                <p>
                  Text 4.5:1, pictograms and arrows 3:1, focus indicators 3:1. Warm paper on deep green passes;
                  amber on paper is reserved for accents and never for safety text.
                </p>
              </div>
              <div>
                <h3>What repeats</h3>
                <p>
                  Every sign repeats the destination in words, the floor or building, and a pictogram. QR is an
                  optional extra. No instruction depends on a phone, a scan or a colour alone.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="a11y-section a11y-section--audit" id="a11y-audit" aria-labelledby="a11y-audit-title">
          <div className="sgn-section-head">
            <div>
              <p className="eyebrow">Field audit</p>
              <h2 id="a11y-audit-title">What must be measured first</h2>
            </div>
            <p>
              Print this checklist and walk the campus with an access consultant. Record evidence for each row before
              a single location is added to the map or a sign is fabricated.
            </p>
          </div>

          <div className="sgn-table-wrap">
            <table className="sgn-table a11y-table a11y-table--audit">
              <thead>
                <tr>
                  <th aria-label="Field check" />
                  <th>Check</th>
                  <th>What to record</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {auditItems.map((item) => (
                  <tr key={item.check}>
                    <td>
                      <span className="a11y-check" aria-hidden="true" />
                    </td>
                    <td>{item.check}</td>
                    <td>{item.record}</td>
                    <td>
                      <span className="a11y-verify a11y-verify--inline">
                        <Icon name="warning" size={12} />
                        Not surveyed
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="a11y-contract">
            <div>
              <h3>Proposed record contract</h3>
              <p>
                When the audit exists, each record should carry an ID, type, building and floor, location text,
                coordinates, measurements, a photograph, confidence and the surveyor and date. Until then the data
                stays honestly empty:
              </p>
            </div>
            <pre>
              <code>{`{
  "status": "not-surveyed",
  "surveyedAt": null,
  "records": []
}`}</code>
            </pre>
          </div>
        </section>

        <section className="a11y-notes" aria-labelledby="a11y-notes-title">
          <div>
            <p className="eyebrow">Scope</p>
            <h2 id="a11y-notes-title">What this page does not claim</h2>
          </div>
          <div className="a11y-notes__grid">
            <div>
              <Icon name="warning" size={18} />
              <h3>Not a compliance certificate</h3>
              <p>
                Compliance with ISO 7010, local building regulations or accessibility law must be confirmed by a
                qualified access consultant. These are proposed design templates.
              </p>
            </div>
            <div>
              <Icon name="first-aid" size={18} />
              <h3>Not an emergency plan</h3>
              <p>
                Escape routes, refuge points and assembly areas are operational decisions. Follow the campus fire
                officer and the approved emergency plan.
              </p>
            </div>
            <div>
              <Icon name="pin" size={18} />
              <h3>No named locations</h3>
              <p>
                Zero accessible entrances, lifts, washrooms, refuges or assembly points are asserted here. A blank is
                more useful than a confident guess.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="signage-page__footer">
        <div>
          <strong>PVPPCOE Campus Navigator</strong>
          <span>Proposed accessibility &amp; safety wayfinding system</span>
        </div>
        <div>
          <span>Phase 4 · Design templates, not surveyed locations</span>
          <span>{pictograms.length} pictograms · {templates.length} templates · 0 locations verified</span>
        </div>
      </footer>
    </div>
  )
}
