import { Icon, type IconName } from './Icon'
import { publicUrl } from '../hooks/useCampusData'
import '../styles/brand.css'

interface Swatch {
  name: string
  token: string
  hex: string
  rgb: string
  contrast: string
  use: string
  tone?: 'light' | 'dark'
}

const coreColours: Swatch[] = [
  {
    name: 'Campus green',
    token: '--green',
    hex: '#1F5A40',
    rgb: '31 · 90 · 64',
    contrast: '7.96:1 on paper',
    use: 'Primary field, headings, navigation chrome.',
    tone: 'dark',
  },
  {
    name: 'Deep pine',
    token: '--green-deep',
    hex: '#143D2C',
    rgb: '20 · 61 · 44',
    contrast: '11.92:1 on paper',
    use: 'Signage fields, reversed surfaces, dark panels.',
    tone: 'dark',
  },
  {
    name: 'Leaf',
    token: '--green-2',
    hex: '#2D7A55',
    rgb: '45 · 122 · 85',
    contrast: '5.13:1 on paper',
    use: 'Interactive states, positive status, focus ring.',
    tone: 'dark',
  },
  {
    name: 'Signal amber',
    token: '--amber',
    hex: '#E5A13C',
    rgb: '229 · 161 · 60',
    contrast: '5.48:1 on pine',
    use: 'Direction accents and QR frames. Never small body text on paper.',
    tone: 'light',
  },
  {
    name: 'Warm paper',
    token: '--surface',
    hex: '#FFFDF8',
    rgb: '255 · 253 · 248',
    contrast: 'Base surface',
    use: 'Default surface and print stock reference.',
    tone: 'light',
  },
  {
    name: 'Stone',
    token: '--bg',
    hex: '#F2EFE6',
    rgb: '242 · 239 · 230',
    contrast: 'Base surface',
    use: 'Secondary surface, map ground, quiet sections.',
    tone: 'light',
  },
  {
    name: 'Ink',
    token: '--ink',
    hex: '#1F2D26',
    rgb: '31 · 45 · 38',
    contrast: '14.13:1 on paper',
    use: 'Body text and dense labels on paper.',
    tone: 'dark',
  },
  {
    name: 'Muted ink',
    token: '--ink-2',
    hex: '#56665C',
    rgb: '86 · 102 · 92',
    contrast: '5.99:1 on paper',
    use: 'Secondary text. This is the lightest value allowed for small type.',
    tone: 'dark',
  },
]

const functionalColours: Swatch[] = [
  {
    name: 'Access blue',
    token: 'Functional',
    hex: '#1F4E79',
    rgb: '31 · 78 · 121',
    contrast: '8.52:1 on paper',
    use: 'Step-free access, lifts, accessible routes and facilities.',
    tone: 'dark',
  },
  {
    name: 'Safety red',
    token: 'Functional',
    hex: '#A32A22',
    rgb: '163 · 42 · 34',
    contrast: '7.09:1 on paper',
    use: 'Prohibition, fire equipment and emergency information.',
    tone: 'dark',
  },
  {
    name: 'Safe green',
    token: 'Functional',
    hex: '#1F5A40',
    rgb: '31 · 90 · 64',
    contrast: '7.96:1 on paper',
    use: 'Safe condition, first aid, exit and assembly.',
    tone: 'dark',
  },
  {
    name: 'Caution amber',
    token: 'Functional',
    hex: '#E5A13C',
    rgb: '229 · 161 · 60',
    contrast: '5.48:1 on pine',
    use: 'Hazards and temporary notices, always paired with a word.',
    tone: 'light',
  },
]

const typeScale = [
  ['Display', 'Fraunces 600', '64 / 60 px', '-0.03em', 'Campus name, cover statements'],
  ['Heading 1', 'Fraunces 600', '44 / 46 px', '-0.02em', 'Page and board titles'],
  ['Heading 2', 'Fraunces 600', '30 / 34 px', '-0.02em', 'Section titles'],
  ['Heading 3', 'Plus Jakarta Sans 800', '20 / 26 px', '-0.01em', 'Panel and card titles'],
  ['Lead', 'Plus Jakarta Sans 500', '18 / 28 px', '0', 'Intro paragraphs'],
  ['Body', 'Plus Jakarta Sans 400', '15.5 / 25 px', '0', 'Running text and instructions'],
  ['Small', 'Plus Jakarta Sans 500', '13 / 20 px', '0', 'Captions and supporting notes'],
  ['Label', 'Plus Jakarta Sans 800', '11 / 14 px', '0.12em, caps', 'Board headers and section labels'],
  ['Data', 'Plus Jakarta Sans 700', '13 / 18 px', '0.01em', 'Room numbers, codes, dimensions'],
]

const brandIcons: Array<{ name: IconName; label: string }> = [
  { name: 'pin', label: 'Destination' },
  { name: 'building', label: 'Building' },
  { name: 'layers', label: 'Floor' },
  { name: 'locate', label: 'Location' },
  { name: 'compass', label: 'Directions' },
  { name: 'qr', label: 'QR code' },
  { name: 'accessibility', label: 'Access' },
  { name: 'parking', label: 'Parking' },
  { name: 'gate', label: 'Entrance' },
  { name: 'food', label: 'Food' },
  { name: 'first-aid', label: 'First aid' },
  { name: 'print', label: 'Print' },
]

const misuse = [
  {
    title: 'Do not stretch or squash',
    note: 'Scale both axes together. The symbol stays square.',
    className: 'is-stretched',
  },
  {
    title: 'Do not recolour',
    note: 'Only the approved green, paper and mono versions exist.',
    className: 'is-recoloured',
  },
  {
    title: 'Do not add effects',
    note: 'No shadow, glow, bevel or gradient behind the lockup.',
    className: 'is-shadowed',
  },
  {
    title: 'Do not outline the pin',
    note: 'The pin is already a line. Outlining doubles the weight.',
    className: 'is-outlined',
  },
  {
    title: 'Do not crowd the mark',
    note: 'Keep the clear space free of type, codes and map lines.',
    className: 'is-crowded',
  },
  {
    title: 'Never present it as the college seal',
    note: 'This is an original navigator identity, not an official institutional mark.',
    className: 'is-seal',
  },
]

const assets = [
  {
    name: 'Primary symbol',
    file: 'navigator-symbol.svg',
    png: 'navigator-symbol.png',
    format: 'SVG · PNG',
    size: '1024 × 1024 px',
    use: 'App icon, lanyard, social avatar, small-format print.',
  },
  {
    name: 'One-colour symbol',
    file: 'navigator-symbol-mono.svg',
    png: null,
    format: 'SVG',
    size: 'Vector',
    use: 'Engraving, etching, single-colour stamps and fax-safe documents.',
  },
  {
    name: 'Horizontal lockup',
    file: 'navigator-lockup.svg',
    png: 'navigator-lockup.png',
    format: 'SVG · PNG',
    size: '2080 × 520 px',
    use: 'Default lockup for headers, covers and signage headers.',
  },
  {
    name: 'Reversed lockup',
    file: 'navigator-lockup-reversed.svg',
    png: 'navigator-lockup-reversed.png',
    format: 'SVG · PNG',
    size: '2080 × 520 px',
    use: 'Deep pine or dark photographic panels with enough contrast.',
  },
  {
    name: 'Stacked lockup',
    file: 'navigator-stacked.svg',
    png: 'navigator-stacked.png',
    format: 'SVG · PNG',
    size: '1280 × 880 px',
    use: 'Square and narrow formats, certificates, tote and cover layouts.',
  },
  {
    name: 'Small-size icon',
    file: 'favicon.svg',
    png: null,
    format: 'SVG',
    size: '32 × 32 px grid',
    use: 'Browser tab and favicon only. The solid pin survives at 16 px.',
  },
]

const colourContrastPairs = [
  { pair: 'Deep pine #143D2C on Warm paper #FFFDF8', ratio: '11.92:1', grade: 'AAA', rule: 'Primary headings, QR modules, fine labels' },
  { pair: 'Ink #1F2D26 on Warm paper #FFFDF8', ratio: '14.13:1', grade: 'AAA', rule: 'Body copy, room directories, route steps' },
  { pair: 'Campus green #1F5A40 on Warm paper #FFFDF8', ratio: '7.96:1', grade: 'AAA', rule: 'Headers, section rules, wayfinding banners' },
  { pair: 'Signal amber #E5A13C on Deep pine #143D2C', ratio: '5.48:1', grade: 'AA', rule: 'Arrows, step badges, reversed accents' },
  { pair: 'Access blue #1F4E79 / Safety red #A32A22 on Paper', ratio: '8.52:1 / 7.09:1', grade: 'AAA', rule: 'Proposed accessibility & emergency signs' },
]

const colourMisuse = [
  {
    title: 'Never set amber text on warm paper',
    sample: 'Seminar Hall 216',
    sampleClass: 'is-amber-on-paper',
    note: '2.18:1 contrast fails WCAG AA. Reserve #E5A13C for fills, borders and reversed pine panels.',
  },
  {
    title: 'Never drop small labels below #56665C',
    sample: 'North entrance · Ground',
    sampleClass: 'is-faint-grey',
    note: 'Pale grey fades under outdoor glare and matte laminate.',
  },
  {
    title: 'Never use colour alone for verification',
    sample: '● Partial',
    sampleClass: 'is-colour-only',
    note: 'Always pair status dots with words such as Verified or Needs campus verification.',
  },
  {
    title: 'Never print QR modules on dark or tinted fills',
    sample: 'QR #143D2C',
    sampleClass: 'is-tinted-qr',
    note: 'Keep the four-module quiet zone in #FFFDF8 so phone cameras lock cleanly.',
  },
]

const mapTokens = [
  { swatch: '#F7D86A', border: '#D9822B', label: 'Academic building fill & outline', note: 'Main Academic Block & Padmabhushan footprints' },
  { swatch: '#B8D7A8', border: '#4F8F3F', label: 'Campus turf & landscape green', note: 'Sports turf, lawns and tree canopies' },
  { swatch: '#D4CEC0', border: '#9E9788', label: 'Campus roads & loop', note: 'Vehicular loop; indicative unless footpath verified' },
  { swatch: '#E8DFC8', border: '#B9AE93', label: 'Verified pedestrian footpaths', note: 'Confirmed walkable outdoor links only' },
  { swatch: '#D8E2EC', border: '#5B7FA6', label: 'Parking zones', note: 'West & South Parking — marked indicative' },
  { swatch: '#1D4ED8', border: '#0F766E', label: 'Indoor room pins (AICTE scan)', note: 'Classrooms #1D4ED8 · Labs #0F766E · Workshops #B45309 · Offices #6D28D9 · Amenity #B91C1C' },
]

const signageQrRules = [
  {
    title: 'Board hierarchy',
    points: [
      '1. Destination name in Fraunces (largest element).',
      '2. Action or floor/room context in Plus Jakarta Sans.',
      '3. QR panel with quiet zone and written fallback URL.',
      '4. Verification strip naming any unconfirmed data.',
    ],
  },
  {
    title: 'QR placement & print rules',
    points: [
      'Modules #143D2C on #FFFDF8 paper, error correction M.',
      'Keep a 4-module quiet zone; never overlay logos or borders.',
      'Minimum printed size 30 × 30 mm; test scan at 300–500 mm.',
      'Matte UV laminate only — no reflective glass over the code.',
    ],
  },
  {
    title: 'Production & base-URL gate',
    points: [
      '3 mm bleed and 8–15 mm safe margins added at prepress.',
      'Room plates mount 1,450 mm centre beside door handle, not on door leaf.',
      'Committed dev QR assets point to localhost; rebuild with --base before printing.',
      'Do not print partial or indicative boards as verified locations.',
    ],
  },
]

const voiceExamples = [
  {
    weak: 'Seamless navigation at your fingertips.',
    strong: 'Search a room or tap a building. The map is stylised and not to scale.',
    why: 'Write the action, then the limit.',
  },
  {
    weak: 'Turn left after the canteen and follow the crowd.',
    strong: 'Indoor corridor routing is unavailable. Use the floor directory to identify the room.',
    why: 'Never invent a landmark or a turn.',
  },
  {
    weak: 'A fully accessible campus.',
    strong: 'Step-free routes still need campus verification. The access signs are proposed templates.',
    why: 'Do not convert an aspiration into a claim.',
  },
  {
    weak: 'Coming soon — more buildings!',
    strong: 'Needs campus verification. This location is not in the approved campus data yet.',
    why: 'Name the missing evidence instead of promising a date.',
  },
]

function LockupImage({
  variant = 'primary',
  alt,
}: {
  variant?: 'primary' | 'reversed' | 'stacked' | 'symbol'
  alt: string
}) {
  const file =
    variant === 'reversed'
      ? 'navigator-lockup-reversed'
      : variant === 'stacked'
        ? 'navigator-stacked'
        : variant === 'symbol'
          ? 'navigator-symbol'
          : 'navigator-lockup'
  return <img src={publicUrl(`brand/${file}.svg`)} alt={alt} loading="lazy" />
}

function BrandMark({ size = 44 }: { size?: number }) {
  return (
    <span className="brand-symbol" style={{ width: size, height: size }} aria-hidden="true">
      <Icon name="pin" size={Math.round(size * 0.46)} />
    </span>
  )
}

export function BrandPage() {
  return (
    <div className="brand-page">
      <header className="brand-page__header">
        <a className="brand-page__brand" href="./">
          <BrandMark />
          <span>
            <span className="brand-kicker">PVPPCOE · Identity kit</span>
            <strong>Campus Navigator</strong>
          </span>
        </a>
        <nav className="brand-page__nav" aria-label="Brand kit tools">
          <a href="./">
            <Icon name="map" size={15} />
            Campus map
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
          <a href="?page=presentation">
            <Icon name="book" size={15} />
            Presentation
          </a>
          <button type="button" className="btn btn--primary btn--small" onClick={() => window.print()}>
            <Icon name="print" size={15} />
            Print brand kit
          </button>
        </nav>
      </header>

      <main className="brand-page__main">
        <section className="brand-sheet brand-hero" aria-labelledby="brand-title">
          <div className="brand-hero__copy">
            <p className="eyebrow">QUASAR 5.0 · PS05 · Design &amp; Branding</p>
            <h1 id="brand-title">
              One campus.
              <br />
              One visual language.
            </h1>
            <p className="brand-hero__lede">
              A working identity for the PVPPCOE &amp; Visual Arts campus navigator: one symbol, two typefaces,
              a disciplined green palette and a wayfinding system that says what it knows — and what still needs
              a site check.
            </p>
            <div className="brand-hero__actions">
              <a className="btn btn--primary" href="#brand-logo">
                <Icon name="pen" size={16} />
                Open the logo system
              </a>
              <a className="btn btn--ghost" href="#brand-assets">
                <Icon name="download" size={16} />
                Download assets
              </a>
            </div>
            <div className="brand-hero__stats">
              <div>
                <strong>1</strong>
                <span>original symbol</span>
              </div>
              <div>
                <strong>2</strong>
                <span>typefaces</span>
              </div>
              <div>
                <strong>12</strong>
                <span>signage sheets</span>
              </div>
              <div>
                <strong>10</strong>
                <span>core colours</span>
              </div>
            </div>
          </div>

          <div className="brand-hero__art" aria-hidden="true">
            <div className="brand-hero__tile brand-hero__tile--paper">
              <span className="brand-hero__eyebrow">Primary lockup</span>
              <LockupImage alt="" />
              <span className="brand-hero__caption">Campus Navigator · horizontal</span>
            </div>
            <div className="brand-hero__tile brand-hero__tile--pine">
              <BrandMark size={52} />
              <span className="brand-hero__caption">Symbol · reversed</span>
            </div>
            <div className="brand-hero__tile brand-hero__tile--swatches">
              {coreColours.slice(0, 6).map((colour) => (
                <span key={colour.hex} style={{ background: colour.hex }} />
              ))}
            </div>
          </div>

          <div className="brand-hero__notice">
            <Icon name="warning" size={17} />
            <p>
              <strong>Original project identity — not the official college logo.</strong> No official logo,
              seal, photograph or brand guideline was supplied. Replace this mark only with written approval,
              and add the official institutional logo wherever college identification is required.
            </p>
          </div>
        </section>

        <section className="brand-sheet" id="brand-platform" aria-labelledby="platform-title">
          <div className="brand-section-head">
            <span className="brand-section-num">01</span>
            <div>
              <p className="eyebrow">Brand platform</p>
              <h2 id="platform-title">A navigator, not a decoration</h2>
            </div>
            <p>
              The identity exists to make a large, partly unmapped campus easier to read. Every choice should
              help someone find a building, a floor or a room — or understand why that information is not
              available yet.
            </p>
          </div>

          <div className="brand-platform-grid">
            <article>
              <Icon name="compass" size={22} />
              <h3>Purpose</h3>
              <p>
                Give students, staff and visitors one consistent way to identify a destination and start a
                route, indoors and outdoors.
              </p>
            </article>
            <article>
              <Icon name="check" size={22} />
              <h3>Promise</h3>
              <p>
                Clear names, honest confidence labels and a readable map. Unknown routes are shown as unknown,
                never guessed.
              </p>
            </article>
            <article>
              <Icon name="users" size={22} />
              <h3>Personality</h3>
              <p>
                Calm, practical and quietly confident. Closer to a good sign than a marketing campaign.
              </p>
            </article>
            <article>
              <Icon name="sparkle" size={22} />
              <h3>Line</h3>
              <p className="brand-quote">&ldquo;One campus. One identity. One navigation system.&rdquo;</p>
              <p className="brand-quote__source">Existing project tagline, recorded in campus.json.</p>
            </article>
          </div>

          <div className="brand-two-col">
            <div className="brand-panel">
              <h3>What the identity is</h3>
              <ul className="brand-list">
                <li>A student-built wayfinding identity for a prototype.</li>
                <li>A shared visual language across map, QR codes and physical signs.</li>
                <li>A system that carries confidence and source notes into print.</li>
              </ul>
            </div>
            <div className="brand-panel brand-panel--warn">
              <h3>What it is not</h3>
              <ul className="brand-list">
                <li>An official college logo, seal or letterhead.</li>
                <li>A replacement for the college&apos;s own brand guidelines.</li>
                <li>A navigation-grade survey or an accessibility certificate.</li>
              </ul>
            </div>
          </div>

          <div className="brand-naming">
            <div>
              <span className="brand-label">Name</span>
              <strong>Campus Navigator</strong>
              <p>Two words, title case, no hyphen. The product name, not the college name.</p>
            </div>
            <div>
              <span className="brand-label">Institution</span>
              <strong>PVPPCOE &amp; Visual Arts</strong>
              <p>The short institutional lockup used on this identity. The full legal name stays available in data.</p>
            </div>
            <div>
              <span className="brand-label">Descriptor</span>
              <strong>campus wayfinding</strong>
              <p>Lower-case descriptor for secondary lines. Never set it larger than the product name.</p>
            </div>
          </div>

          <div className="brand-audience">
            <span className="brand-label">Audiences · what each one needs first</span>
            <table>
              <thead>
                <tr>
                  <th>Audience</th>
                  <th>First question</th>
                  <th>Primary surface</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Students</td>
                  <td>Which floor and room is this class in?</td>
                  <td>Floor directory, room plate, indoor search</td>
                </tr>
                <tr>
                  <td>Staff &amp; faculty</td>
                  <td>Where is this department or facility?</td>
                  <td>Building board, department panel, outdoor map</td>
                </tr>
                <tr>
                  <td>Visitors</td>
                  <td>How do I start, and what is on this campus?</td>
                  <td>Visitor board, main gate QR, outdoor map</td>
                </tr>
                <tr>
                  <td>Event guests</td>
                  <td>Where is the event, and when does it start?</td>
                  <td>Temporary event board, filled by the event team</td>
                </tr>
              </tbody>
            </table>
            <p className="brand-fineprint">
              Every surface answers one first question. Directory detail, accessibility status and source notes
              stay available underneath instead of competing with the destination name.
            </p>
          </div>
        </section>

        <section className="brand-sheet" id="brand-logo" aria-labelledby="logo-title">
          <div className="brand-section-head">
            <span className="brand-section-num">02</span>
            <div>
              <p className="eyebrow">Logo system</p>
              <h2 id="logo-title">One symbol, three lockups</h2>
            </div>
            <p>
              The pin-inside-a-square is a location marker, not a college crest. It exists in a primary
              horizontal lockup, a stacked lockup for square formats and a one-colour build for fabrication.
            </p>
          </div>

          <div className="brand-logo-grid">
            <div className="brand-logo-card brand-logo-card--wide">
              <span className="brand-label">Primary · horizontal</span>
              <div className="brand-logo-card__stage">
                <LockupImage alt="Campus Navigator primary horizontal lockup" />
              </div>
              <p>Use this by default. Minimum width 38 mm print or 140 px screen.</p>
            </div>

            <div className="brand-logo-card">
              <span className="brand-label">Symbol</span>
              <div className="brand-logo-card__stage brand-logo-card__stage--symbol">
                <LockupImage variant="symbol" alt="Campus Navigator symbol" />
              </div>
              <p>Use alone only when the name is already present. Minimum 12 mm / 24 px.</p>
            </div>

            <div className="brand-logo-card brand-logo-card--pine">
              <span className="brand-label">Reversed</span>
              <div className="brand-logo-card__stage">
                <LockupImage variant="reversed" alt="Campus Navigator reversed lockup" />
              </div>
              <p>Deep pine only. Do not place on mid-tone photography without a solid panel.</p>
            </div>

            <div className="brand-logo-card">
              <span className="brand-label">Stacked</span>
              <div className="brand-logo-card__stage">
                <LockupImage variant="stacked" alt="Campus Navigator stacked lockup" />
              </div>
              <p>For square and narrow formats. Minimum 24 mm / 100 px.</p>
            </div>

            <div className="brand-logo-card brand-logo-card--mono">
              <span className="brand-label">One colour</span>
              <div className="brand-logo-card__stage brand-logo-card__stage--symbol">
                <img src={publicUrl('brand/navigator-symbol-mono.svg')} alt="Campus Navigator one-colour symbol" loading="lazy" />
              </div>
              <p>For engraving, etching and stamps. Paper is knocked out of the mark.</p>
            </div>
          </div>

          <div className="brand-logo-support">
            <div className="brand-clearspace">
              <span className="brand-label">Clear space</span>
              <div className="brand-clearspace__frame">
                <span className="brand-clearspace__x brand-clearspace__x--top">x</span>
                <span className="brand-clearspace__x brand-clearspace__x--left">x</span>
                <div className="brand-clearspace__inner">
                  <LockupImage alt="Clear-space diagram for the horizontal lockup" />
                </div>
              </div>
              <p>
                <strong>x = half the symbol height.</strong> Keep at least x free on every side, and never
                less than 8 mm in print or 16 px on screen.
              </p>
            </div>

            <div className="brand-sizes">
              <span className="brand-label">Minimum sizes</span>
              <table>
                <thead>
                  <tr>
                    <th>Version</th>
                    <th>Print</th>
                    <th>Screen</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Symbol</td>
                    <td>12 mm</td>
                    <td>24 px</td>
                  </tr>
                  <tr>
                    <td>Horizontal lockup</td>
                    <td>38 mm wide</td>
                    <td>140 px wide</td>
                  </tr>
                  <tr>
                    <td>Stacked lockup</td>
                    <td>24 mm wide</td>
                    <td>100 px wide</td>
                  </tr>
                  <tr>
                    <td>Small-size icon</td>
                    <td>Not for print</td>
                    <td>16–32 px</td>
                  </tr>
                </tbody>
              </table>
              <p>
                The small-size icon swaps the line pin for a solid pin so it survives a 16 px favicon. Do not
                enlarge that variant.
              </p>
            </div>
          </div>
        </section>

        <section className="brand-sheet" id="brand-logo-usage" aria-labelledby="usage-title">
          <div className="brand-section-head">
            <span className="brand-section-num">02b</span>
            <div>
              <p className="eyebrow">Logo usage</p>
              <h2 id="usage-title">Protect the mark, leave room for the college</h2>
            </div>
            <p>
              A navigator identity has to survive engraving, vinyl, screen print and a 16 px favicon. These
              rules keep it recognisable and keep it clearly separate from the official institutional brand.
            </p>
          </div>

          <div className="brand-misuse">
            <span className="brand-label">Misuse</span>
            <div className="brand-misuse-grid">
              {misuse.map((item) => (
                <div className="brand-misuse-card" key={item.title}>
                  <div className={`brand-misuse-card__stage ${item.className}`}>
                    {item.className === 'is-seal' ? (
                      <span className="brand-fake-seal">PVPPCOE<br />OFFICIAL</span>
                    ) : (
                      <LockupImage variant="primary" alt="" />
                    )}
                  </div>
                  <strong>{item.title}</strong>
                  <p>{item.note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="brand-usage-panels">
            <div className="brand-cobrand">
              <span className="brand-label">Co-branding with the official college mark</span>
              <div className="brand-cobrand__stage">
                <span className="brand-cobrand__official">
                  Official logo
                  <small>to be supplied</small>
                </span>
                <span className="brand-cobrand__divider" aria-hidden="true" />
                <LockupImage alt="Campus Navigator lockup" />
              </div>
              <ol className="brand-numbered">
                <li>Place the official college mark first, on the left or above.</li>
                <li>Separate the two marks with at least 2x clear space.</li>
                <li>Never merge, trace or redraw the official logo.</li>
                <li>Do not use the navigator symbol as a substitute seal.</li>
              </ol>
            </div>

            <div className="brand-backgrounds">
              <span className="brand-label">Approved backgrounds</span>
              <div className="brand-backgrounds__grid">
                <div className="brand-backgrounds__tile brand-backgrounds__tile--paper">
                  <LockupImage alt="" />
                  <span>Warm paper</span>
                </div>
                <div className="brand-backgrounds__tile brand-backgrounds__tile--pine">
                  <LockupImage variant="reversed" alt="" />
                  <span>Deep pine · reversed</span>
                </div>
                <div className="brand-backgrounds__tile brand-backgrounds__tile--green">
                  <LockupImage variant="reversed" alt="" />
                  <span>Campus green · reversed</span>
                </div>
              </div>
              <p>
                Avoid busy map lines, mid-tone photography and gradients behind the lockup. If a photograph is
                unavoidable, place the lockup on a solid paper or pine panel first.
              </p>
            </div>
          </div>

          <div className="brand-fineprint">
            Official logo, seal and institutional photography were not supplied for this project. The
            co-branding diagram is a placement guide, not a finished lockup.
          </div>
        </section>

        <section className="brand-sheet" id="brand-colour" aria-labelledby="colour-title">
          <div className="brand-section-head">
            <span className="brand-section-num">03</span>
            <div>
              <p className="eyebrow">Colour</p>
              <h2 id="colour-title">Campus green carries the system</h2>
            </div>
            <p>
              Green identifies the campus, amber marks a decision point, and warm paper keeps long labels
              readable. Functional colours belong only to access and safety information.
            </p>
          </div>

          <div className="brand-swatch-grid">
            {coreColours.map((colour) => (
              <article className="brand-swatch" key={colour.hex + colour.name}>
                <span
                  className="brand-swatch__chip"
                  style={{ background: colour.hex, color: colour.tone === 'light' ? '#1F2D26' : '#FFFDF8' }}
                >
                  <span>{colour.hex}</span>
                </span>
                <div className="brand-swatch__body">
                  <strong>{colour.name}</strong>
                  <span className="brand-swatch__meta">
                    {colour.token} · RGB {colour.rgb}
                  </span>
                  <span className="brand-swatch__contrast">{colour.contrast}</span>
                  <p>{colour.use}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="brand-colour-note">
            <div className="brand-ratio">
              <span className="brand-label">Working ratio</span>
              <div className="brand-ratio__bar" aria-hidden="true">
                <span style={{ flex: 6, background: '#FFFDF8' }} />
                <span style={{ flex: 3, background: '#1F5A40' }} />
                <span style={{ flex: 1, background: '#E5A13C' }} />
              </div>
              <p>60% warm paper · 30% campus green · 10% amber and functional colour.</p>
            </div>
            <div className="brand-colour-caveat">
              <Icon name="info" size={17} />
              <p>
                <strong>Accessibility is measured in sRGB.</strong> Amber on paper is 2.18:1 and may only be a
                fill or accent, never text. CMYK builds, stock and laminate will shift the colour: set them at
                prepress and proof the final material.
              </p>
            </div>
          </div>

          <div className="brand-functional">
            <span className="brand-label">Functional palette · proposed for access and safety</span>
            <div className="brand-functional-grid">
              {functionalColours.map((colour) => (
                <div className="brand-functional-card" key={colour.name}>
                  <span className="brand-functional-card__chip" style={{ background: colour.hex }} />
                  <div>
                    <strong>{colour.name}</strong>
                    <span>{colour.hex} · {colour.contrast}</span>
                    <p>{colour.use}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="brand-fineprint">
              Proposed concept palette audited from the working prototype — not yet formally approved by college
              administration. Functional roles follow the proposed accessibility and safety system and do not
              certify any campus location without an on-site survey.
            </p>
          </div>
        </section>

        <section className="brand-sheet" id="brand-colour-contrast" aria-labelledby="contrast-title">
          <div className="brand-section-head">
            <span className="brand-section-num">03b</span>
            <div>
              <p className="eyebrow">Contrast &amp; colour misuse</p>
              <h2 id="contrast-title">Legibility checks before ink hits paper</h2>
            </div>
            <p>
              Every text and pictogram pair is checked against WCAG 2.1 AA (4.5:1 for small text, 3:1 for large
              icons and arrows). Pairs that fail are banned from signage and UI labels.
            </p>
          </div>

          <div className="brand-contrast-table">
            <span className="brand-label">Approved contrast pairs (sRGB)</span>
            <table>
              <thead>
                <tr>
                  <th>Foreground / background</th>
                  <th>Ratio</th>
                  <th>Level</th>
                  <th>Approved use</th>
                </tr>
              </thead>
              <tbody>
                {colourContrastPairs.map((row) => (
                  <tr key={row.pair}>
                    <td>{row.pair}</td>
                    <td>{row.ratio}</td>
                    <td><span className="brand-grade">{row.grade}</span></td>
                    <td>{row.rule}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="brand-misuse">
            <span className="brand-label">Incorrect colour usage</span>
            <div className="brand-colour-misuse-grid">
              {colourMisuse.map((item) => (
                <div className="brand-misuse-card" key={item.title}>
                  <div className={`brand-colour-misuse-stage ${item.sampleClass}`}>
                    <span>{item.sample}</span>
                  </div>
                  <strong>{item.title}</strong>
                  <p>{item.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="brand-sheet" id="brand-type" aria-labelledby="type-title">
          <div className="brand-section-head">
            <span className="brand-section-num">04</span>
            <div>
              <p className="eyebrow">Typography</p>
              <h2 id="type-title">A serif for places, a sans for instructions</h2>
            </div>
            <p>
              Fraunces gives buildings and rooms a memorable name. Plus Jakarta Sans handles directions, data
              and the smallest labels without losing legibility.
            </p>
          </div>

          <div className="brand-type-specimen">
            <div className="brand-type-specimen__display">
              <span className="brand-label">Fraunces · display</span>
              <p className="brand-type-big">Main Academic Block</p>
              <p className="brand-type-alphabet">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />abcdefghijklmnopqrstuvwxyz 0123456789</p>
            </div>
            <div className="brand-type-specimen__body">
              <span className="brand-label">Plus Jakarta Sans · instruction</span>
              <p className="brand-type-lead">
                Search a room, tap a building or scan a code. The map shows verified routes and names the gaps.
              </p>
              <p className="brand-type-body">
                Body copy stays at 15.5 px or larger on screen. Small print never drops below 13 px, and
                low-contrast grey is reserved for non-essential captions.
              </p>
              <p className="brand-type-alphabet brand-type-alphabet--sans">
                ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />abcdefghijklmnopqrstuvwxyz 0123456789
              </p>
            </div>
          </div>

          <div className="brand-type-grid">
            <div className="brand-type-card">
              <span className="brand-label">Roles</span>
              <dl>
                <div>
                  <dt>Fraunces</dt>
                  <dd>Display and destination names. Weights 600 and 700. Optical size follows the point size.</dd>
                </div>
                <div>
                  <dt>Plus Jakarta Sans</dt>
                  <dd>Interface, labels, route steps and data. Weights 400, 500, 700 and 800.</dd>
                </div>
                <div>
                  <dt>Fallbacks</dt>
                  <dd>Fraunces → Georgia → serif. Plus Jakarta Sans → Segoe UI → system-ui → sans-serif.</dd>
                </div>
              </dl>
            </div>

            <div className="brand-scale">
              <span className="brand-label">Scale</span>
              <table>
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Face</th>
                    <th>Size / line</th>
                    <th>Tracking</th>
                  </tr>
                </thead>
                <tbody>
                  {typeScale.map((row) => (
                    <tr key={row[0]}>
                      <td>{row[0]}</td>
                      <td>{row[1]}</td>
                      <td>{row[2]}</td>
                      <td>{row[3]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="brand-type-rules">
            <div>
              <h3>Do</h3>
              <ul className="brand-list">
                <li>Set the destination name in Fraunces and the instruction in the sans.</li>
                <li>Keep labels in sentence case; reserve caps for short labels.</li>
                <li>Use tabular figures for room numbers and dimensions where supported.</li>
              </ul>
            </div>
            <div>
              <h3>Do not</h3>
              <ul className="brand-list">
                <li>Stretch, condense or letterspace running text.</li>
                <li>Use all caps for a full sentence.</li>
                <li>Set amber or light green as body text on paper.</li>
              </ul>
            </div>
            <div className="brand-licence">
              <Icon name="info" size={17} />
              <p>
                Both families are open source under the SIL Open Font License and are loaded from Google Fonts
                in this prototype. Self-host the font files for offline use, exhibition machines and print
                production.
              </p>
            </div>
          </div>
        </section>

        <section className="brand-sheet" id="brand-voice" aria-labelledby="voice-title">
          <div className="brand-section-head">
            <span className="brand-section-num">05</span>
            <div>
              <p className="eyebrow">Icons &amp; voice</p>
              <h2 id="voice-title">Say the useful thing, then stop</h2>
            </div>
            <p>
              Wayfinding copy is read under time pressure. Icons speed up recognition, but text carries the
              meaning — especially when a route or an accessibility claim is missing.
            </p>
          </div>

          <div className="brand-icon-block">
            <div className="brand-icon-block__head">
              <span className="brand-label">Wayfinding icons</span>
              <p>24 px grid · 1.8 stroke · rounded caps · never the only signal for a critical instruction.</p>
            </div>
            <div className="brand-icon-grid">
              {brandIcons.map((icon) => (
                <div key={icon.name}>
                  <span>
                    <Icon name={icon.name} size={22} />
                  </span>
                  <small>{icon.label}</small>
                </div>
              ))}
            </div>
          </div>

          <div className="brand-voice-grid">
            {voiceExamples.map((example) => (
              <article key={example.weak}>
                <div className="brand-voice-row brand-voice-row--weak">
                  <span>Instead of</span>
                  <p>{example.weak}</p>
                </div>
                <div className="brand-voice-row brand-voice-row--strong">
                  <span>Write</span>
                  <p>{example.strong}</p>
                </div>
                <small>{example.why}</small>
              </article>
            ))}
          </div>

          <div className="brand-voice-rules">
            <div>
              <h3>Four rules</h3>
              <ol className="brand-numbered">
                <li>Name the destination before the instruction.</li>
                <li>State the limit next to the feature it affects.</li>
                <li>Use plain verbs: search, tap, scan, follow, ask.</li>
                <li>Never dress a proposal as a confirmed campus fact.</li>
              </ol>
            </div>
            <div className="brand-microcopy">
              <span className="brand-label">Microcopy defaults</span>
              <dl>
                <div>
                  <dt>Primary action</dt>
                  <dd>Get directions</dd>
                </div>
                <div>
                  <dt>Unknown place</dt>
                  <dd>Destination not recognised</dd>
                </div>
                <div>
                  <dt>Unverified data</dt>
                  <dd>Needs campus verification</dd>
                </div>
                <div>
                  <dt>No route</dt>
                  <dd>No verified walking route</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section className="brand-sheet" id="brand-map" aria-labelledby="map-lang-title">
          <div className="brand-section-head">
            <span className="brand-section-num">05b</span>
            <div>
              <p className="eyebrow">Map visual language</p>
              <h2 id="map-lang-title">One map style, honest about scale and gaps</h2>
            </div>
            <p>
              Outdoor footprints are traced in warm illustrated geometry; indoor floors preserve the original
              AICTE architectural scans untouched and place colour-coded pins only where a room label was read.
            </p>
          </div>

          <div className="brand-map-split">
            <div className="brand-map-preview">
              <img src={publicUrl('campus-map.svg')} alt="Stylised outdoor campus map vector trace" loading="lazy" />
              <div className="brand-map-preview__meta">
                <span>campus-map.svg · 1600 × 1000 viewBox</span>
                <span>Not to scale · stylised satellite trace</span>
              </div>
            </div>

            <div className="brand-map-tokens">
              <span className="brand-label">Cartographic &amp; indoor pin tokens</span>
              <div className="brand-map-token-list">
                {mapTokens.map((token) => (
                  <div className="brand-map-token" key={token.label}>
                    <span
                      className="brand-map-token__chip"
                      style={{ background: token.swatch, borderColor: token.border }}
                    />
                    <div>
                      <strong>{token.label}</strong>
                      <small>{token.note}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="brand-fineprint">
            Rule: never redraw indoor walls, never invent unverified paths on the outdoor loop, and never drop a
            map pin for an unpinned room (`Position not pinned`).
          </div>
        </section>

        <section className="brand-sheet" id="brand-signage-qr" aria-labelledby="signage-qr-title">
          <div className="brand-section-head">
            <span className="brand-section-num">05c</span>
            <div>
              <p className="eyebrow">Signage &amp; QR rules</p>
              <h2 id="signage-qr-title">Consistent grids from gate board to room plate</h2>
            </div>
            <p>
              Every physical sign shares the same typographic hierarchy, quiet-zone QR framing and verification
              treatment so visitors recognise the system at a glance.
            </p>
          </div>

          <div className="brand-rules-grid">
            {signageQrRules.map((group) => (
              <article className="brand-rules-card" key={group.title}>
                <h3>{group.title}</h3>
                <ul className="brand-list">
                  {group.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="brand-rules-links">
            <a className="btn btn--primary" href="?page=signage">
              <Icon name="print" size={16} />
              Open physical signage family
            </a>
            <a className="btn btn--ghost" href="?page=accessibility">
              <Icon name="accessibility" size={16} />
              Open access &amp; safety signs
            </a>
            <a className="btn btn--ghost" href="?page=qr">
              <Icon name="qr" size={16} />
              Open QR registry (161 codes)
            </a>
          </div>
        </section>

        <section className="brand-sheet" id="brand-applications" aria-labelledby="applications-title">
          <div className="brand-section-head">
            <span className="brand-section-num">06</span>
            <div>
              <p className="eyebrow">Applications</p>
              <h2 id="applications-title">The identity in use</h2>
            </div>
            <p>
              These are concept applications, not photographs of campus. Names, dates and contact fields stay
              blank until the college supplies verified information.
            </p>
          </div>

          <div className="brand-apps-grid">
            <div className="brand-app brand-app--wide">
              <span className="brand-app__label">Digital header</span>
              <div className="brand-app-browser">
                <div className="brand-app-browser__bar">
                  <span />
                  <span />
                  <span />
                  <em>campus navigator</em>
                </div>
                <div className="brand-app-browser__header">
                  <BrandMark size={34} />
                  <div>
                    <span>PVPPCOE · Vasantdada Patil Pratishthan&apos;s</span>
                    <strong>Campus Navigator</strong>
                  </div>
                  <span className="brand-app-browser__pill">Search a room</span>
                  <span className="brand-app-browser__dot"><Icon name="qr" size={15} /></span>
                  <span className="brand-app-browser__dot"><Icon name="accessibility" size={15} /></span>
                </div>
                <div className="brand-app-browser__body">
                  <span className="brand-app-browser__title">Outdoor campus map</span>
                  <img src={publicUrl('campus-map.svg')} alt="Stylised campus map used in the digital header concept" loading="lazy" />
                </div>
              </div>
              <p>The app header reuses the lockup, the paper surface and the same green chrome.</p>
            </div>

            <div className="brand-app">
              <span className="brand-app__label">Lanyard · template</span>
              <div className="brand-lanyard">
                <span className="brand-lanyard__slot" />
                <BrandMark size={40} />
                <span className="brand-lanyard__kicker">PVPPCOE &amp; Visual Arts</span>
                <strong>VISITOR</strong>
                <div className="brand-lanyard__fields">
                  <span>Name</span>
                  <span>Department</span>
                  <span>Valid until</span>
                </div>
                <span className="brand-lanyard__foot">Needs verified card data</span>
              </div>
              <p>Blank fields only. Do not print a campus ID until the card system and data owner are confirmed.</p>
            </div>

            <div className="brand-app">
              <span className="brand-app__label">Presentation cover</span>
              <div className="brand-cover">
                <span className="brand-cover__kicker">QUASAR 5.0 · PS05</span>
                <div>
                  <strong>Campus<br />Navigator</strong>
                  <span>Design &amp; branding</span>
                </div>
                <div className="brand-cover__foot">
                  <BrandMark size={30} />
                  <span>One campus.<br />One visual language.</span>
                </div>
              </div>
              <p>Deep pine cover with the reversed lockup and the project tagline.</p>
            </div>

            <div className="brand-app">
              <span className="brand-app__label">Social tile</span>
              <div className="brand-social">
                <img src={publicUrl('campus-map.svg')} alt="" aria-hidden="true" />
                <div>
                  <BrandMark size={38} />
                  <strong>Find your way.</strong>
                  <span>One campus. One identity.<br />One navigation system.</span>
                </div>
                <small>Concept · not a campus photograph</small>
              </div>
              <p>A square tile built from the map trace, not a stock photograph.</p>
            </div>

            <div className="brand-app">
              <span className="brand-app__label">Guideline cover</span>
              <div className="brand-report">
                <span className="brand-report__kicker">Brand identity guidelines</span>
                <strong>Campus<br />Navigator</strong>
                <span className="brand-report__meta">Version 1.0 · concept<br />PVPPCOE &amp; Visual Arts</span>
                <BrandMark size={34} />
              </div>
              <p>A4 report cover. Official marks and photographs are intentionally absent.</p>
            </div>

            <div className="brand-app">
              <span className="brand-app__label">Signage header</span>
              <div className="brand-signhead">
                <div>
                  <BrandMark size={34} />
                  <span>
                    <strong>PVPPCOE</strong>
                    <small>Campus Navigator</small>
                  </span>
                </div>
                <span className="brand-signhead__code">BLD · 01</span>
              </div>
              <div className="brand-signhead__strip">
                {coreColours.slice(0, 5).map((colour) => (
                  <span key={colour.hex} style={{ background: colour.hex }} />
                ))}
              </div>
              <p>The same lockup and palette run across all twelve signage sheets.</p>
            </div>
          </div>
        </section>

        <section className="brand-sheet" id="brand-assets" aria-labelledby="assets-title">
          <div className="brand-section-head">
            <span className="brand-section-num">07</span>
            <div>
              <p className="eyebrow">Assets &amp; governance</p>
              <h2 id="assets-title">Files, rules and the approval gate</h2>
            </div>
            <p>
              Download the original vector files, then replace the placeholder identity with an approved
              institutional mark when one is supplied. Nothing here is approved for official college use.
            </p>
          </div>

          <div className="brand-asset-table">
            <table>
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Format</th>
                  <th>Size</th>
                  <th>Use</th>
                  <th>Download</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => (
                  <tr key={asset.file}>
                    <td>
                      <strong>{asset.name}</strong>
                      <span>{asset.file}</span>
                    </td>
                    <td>{asset.format}</td>
                    <td>{asset.size}</td>
                    <td>{asset.use}</td>
                    <td>
                      <a href={publicUrl(`brand/${asset.file}`)} download>
                        SVG
                      </a>
                      {asset.png && (
                        <a href={publicUrl(`brand/${asset.png}`)} download>
                          PNG
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="brand-governance">
            <article>
              <Icon name="admin" size={20} />
              <h3>Ownership</h3>
              <p>
                Proposed owner: the Design &amp; Branding team for this project. Final approval sits with
                college administration and the official brand owner.
              </p>
            </article>
            <article>
              <Icon name="check" size={20} />
              <h3>Approval gate</h3>
              <p>
                Do not use this identity on certificates, letterhead, ID cards, wayfinding or public web pages
                until the official logo, name style and brand permission are confirmed.
              </p>
            </article>
            <article>
              <Icon name="layers" size={20} />
              <h3>Versioning</h3>
              <p>
                Name files <code>pvppcoe-navigator_[asset]_[variant]_v1.svg</code>. Increment the version for
                any geometry or colour change; keep the old export.
              </p>
            </article>
            <article>
              <Icon name="print" size={20} />
              <h3>Production</h3>
              <p>
                Supply SVG or 300 dpi PNG, convert to CMYK at prepress, add 3 mm bleed and crop marks, and
                proof every material. Browser output carries no bleed or colour profile.
              </p>
            </article>
          </div>

          <div className="brand-final">
            <div className="brand-final__check">
              <span className="brand-label">Before anything leaves this screen</span>
              <ul className="brand-list">
                <li>Official college logo and written brand permission: still needed.</li>
                <li>Campus photographs and staff portraits: none supplied, none substituted.</li>
                <li>Accessibility and emergency locations: proposed only, survey required.</li>
                <li>QR base URL: development-only until a production URL is configured.</li>
                <li>Print materials: physical proof, material sample and scan test still required.</li>
              </ul>
            </div>
            <div className="brand-final__sign">
              <BrandMark size={46} />
              <p>
                <strong>Concept identity · version 1.0</strong>
                <span>PVPPCOE &amp; Visual Arts · Campus Navigator</span>
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="brand-page__footer">
        <span>Original project identity · not an official college brand</span>
        <a href="#brand-title">Back to top</a>
      </footer>
    </div>
  )
}
