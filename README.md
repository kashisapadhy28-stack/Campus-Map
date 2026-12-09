# Campus Navigator — PVPPCOE & Visual Arts

Phase 2 of the Smart Campus Identifier: an illustrated, interactive **outdoor campus map** for
Vasantdada Patil Pratishthan's College of Engineering and Visual Arts, Chunabhatti, Mumbai, plus
**seven indoor floor maps** (Ground to Sixth) for the main academic block.

The outdoor map is drawn as editable SVG, driven by JSON data, and wrapped in a React + TypeScript
interface with search, category filters, building highlighting, a detail panel, and map
zoom / pan controls. The indoor maps reuse the same shell and add floor switching, room search,
label-anchored room pins, and room details.

> **Important:** the outdoor geometry is an approximate, stylised vector trace of the supplied
> satellite screenshot, and the indoor plans are scanned architect sheets. Neither is a survey,
> CAD drawing, or navigation-grade dataset. See [Data confidence](#data-confidence) before using
> them for anything operational.

---

## Run it

Requires Node.js 20+ (built with Node 26).

```bash
cd campus-app
npm install
npm run dev
```

Open the local URL printed by Vite (default <http://localhost:5173>).

Production build:

```bash
npm run build
npm run preview
```

Type-check + production build is `npm run build`; lint is `npm run lint`.

The indoor SVGs and JSON are committed. To regenerate them from the processed plan crops after
editing `scripts/indoor-source.mjs`, run:

```bash
npm run build:indoor
```

---

## What works in Phase 2

### Outdoor map (Phase 1, still working)

- **Illustrated outdoor map** — top-down, north-up, drawn in SVG with yellow academic
  buildings, orange outlines, grey roads, beige footpaths, green landscaping, a sports turf,
  parking areas, the main gate, and surrounding context (Eastern Express Highway, service
  road, Sion–Chunabhatti Road, neighbouring buildings).
- **Pan and zoom** — drag to pan; scroll wheel or the `+` / `−` controls to zoom; reset to the
  whole campus; fullscreen.
- **Clickable places** — every mapped footprint is a keyboard-focusable SVG group. Selecting
  it highlights the footprint, fits the view to it, and loads its details.
- **Search** — free-text search across building names, abbreviations, departments, facilities,
  floors, and keywords.
- **Category filters** — Academic, Sports, Parking, Gate & access.
- **Right detail panel** — description, confidence badge, departments, facilities, entrances,
  contact links, and a per-floor directory for the main academic block.
- **Transparency modal** — sources and an explanation of what each confidence badge means.
- **Responsive layout** — three columns on wide screens; the search and detail panels become
  overlays below 1120 px.
- **Deep links** — `?building=main-academic` selects a place on load; “Copy link” shares it.

### Indoor maps (Phase 2)

- **Seven separate floor plans** — Ground, First, Second, Third, Fourth, Fifth and Sixth, each
  a standalone SVG at `public/maps/floor-*.svg`.
- **Source-faithful geometry** — each SVG embeds a contrast-enhanced crop of the corresponding
  AICTE architect-plan sheet. Walls, corridors, stairs, lifts and room boundaries are **not
  redrawn**, so their positions stay true to the scan.
- **Label-anchored room pins** — round hotspots sit on the printed room labels. A pin opens the
  room panel with number, name, floor, category, area statement and verification status.
  Rooms whose label position could not be read stay searchable but have **no invented pin**
  (`Position not pinned`).
- **Floor switching** — tabs on the map and floor cards in the room directory; the current
  floor is also written to the URL.
- **Room search across all floors** — search by number, name or category; selecting a result
  switches to its floor and opens the room.
- **Outdoor → indoor link** — selecting the main academic block shows an **Open indoor maps**
  call to action and a per-floor list in the right panel.
- **Room panel** — floor overview with room/pin/verified counts, the list of open questions for
  that floor, and room details with a `Needs verification` badge where applicable.
- **Deep links** — `?building=main-academic&floor=second&room=second-216` opens the indoor map
  on the right floor with the room selected. Exiting returns to the outdoor map while keeping
  the building selected.

---

## Project structure

```text
campus-app/
├─ public/
│  ├─ campus-map.svg          # The editable outdoor map (SVG source of truth)
│  ├─ favicon.svg
│  ├─ maps/
│  │  ├─ base/                # Processed plan crops (*-plan.jpg) from the AICTE PDF
│  │  └─ floor-*.svg          # Ground…Sixth: embedded scan + room-pin hotspots
│  └─ data/
│     ├─ campus.json          # Identity, address, map meta, sources, disclaimer
│     ├─ buildings.json       # Categories, places, facilities, quick links
│     └─ indoor.json          # Floors, rooms, pins, verification notes
├─ scripts/
│  ├─ indoor-source.mjs       # Authoritative floor/room/crop/anchor data
│  └─ build-indoor.mjs        # Generates floor SVGs + indoor.json
├─ src/
│  ├─ App.tsx                 # Shell, layout state, selection, deep links, toasts
│  ├─ types.ts                # Shared TypeScript types
│  ├─ hooks/useCampusData.ts  # Loads the outdoor JSON files (base-URL aware)
│  ├─ hooks/useIndoorData.ts  # Loads indoor.json
│  ├─ components/
│  │  ├─ CampusMap.tsx        # SVG fetch/inject, zoom/pan/fit, click + hover
│  │  ├─ IndoorMap.tsx        # Per-floor SVG, floor tabs, zoom/pan, pins, hover
│  │  ├─ IndoorDirectory.tsx  # Floor chips, cross-floor room search, directory
│  │  ├─ RoomPanel.tsx        # Floor overview / room detail / open questions
│  │  ├─ SearchPanel.tsx      # Outdoor search, filters, quick links, facilities
│  │  ├─ BuildingPanel.tsx    # Directory, selected-place details, indoor CTA
│  │  ├─ DataModal.tsx        # Sources and confidence key (outdoor + indoor)
│  │  ├─ Legend.tsx
│  │  ├─ ConfidenceBadge.tsx
│  │  └─ Icon.tsx             # Inline icon set
│  ├─ styles/app.css          # Application layout and components
│  └─ index.css               # Tokens, reset, global styles
└─ index.html
```

### How the outdoor SVG is wired

`CampusMap.tsx` fetches `/campus-map.svg` at runtime, strips the XML prolog, comments, and the
outer `<svg>` element, then injects the inner markup into a React-controlled SVG. This keeps the
map fully editable in any SVG editor while React owns the viewport.

Interactive groups carry `data-building-id` values that must match `id` values in
`public/data/buildings.json`:

| SVG group                    | `data-building-id` |
| ---------------------------- | ------------------ |
| `parking-west`               | `parking-west`     |
| `parking-south`              | `parking-south`    |
| `bldg-main-academic`         | `main-academic`    |
| `bldg-padmabhushan`          | `padmabhushan`     |
| `bldg-sports-complex`        | `sports-complex`   |
| `turf`                       | `turf`             |
| `main-gate`                  | `main-gate`        |

Adding a place means: draw a group with a unique `data-building-id`, then add a matching entry
to `buildings.json`. No React changes are required for a new clickable footprint.

The map canvas is `1600 × 1000` with a north-up orientation. Keep the root `viewBox` in
`campus.json` in sync if you change it.

### How the indoor maps are wired

1. `scripts/indoor-source.mjs` holds the curated source data: for each floor, the crop rectangle
   in PDF page space and one entry per room (number, name, category, confidence, note, and the
   printed-label anchor used for the pin).
2. `scripts/build-indoor.mjs` reads that file and, for each floor:
   - embeds `public/maps/base/<floor>-plan.jpg` as a base64 JPEG inside an SVG whose `viewBox`
     matches the crop size;
   - draws a `<g data-room-id="…">` hotspot (halo + dot + tooltip/label metadata) at the anchor
     position for every room with `hasPin: true`;
   - writes `public/maps/floor-<floor>.svg` and a consolidated `public/data/indoor.json`.
3. `IndoorMap.tsx` fetches the floor SVG, injects its inner markup, and re-implements the outdoor
   zoom/pan/fit/fullscreen behaviour against the SVG `viewBox`. It also toggles the selected pin
   state and shows hover tooltips.
4. `IndoorDirectory.tsx`, `RoomPanel.tsx` and `App.tsx` provide floor switching, cross-floor room
   search, room details, and URL synchronisation.

If an anchor falls outside its floor's crop, the generator throws rather than guessing. To adjust
a pin, move the anchor in `indoor-source.mjs` and re-run `npm run build:indoor`.

---

## Data confidence

Every outdoor place carries one of three confidence values, shown in the UI:

| Badge | Meaning | Places in Phase 1 |
| ----- | ------- | ----------------- |
| **Satellite label** | Name and location visible in the supplied satellite screenshot | Main academic block, Vasantdada Patil Turf |
| **Partial / verify** | Present in imagery, but the full name or function is unconfirmed | Padmabhushan Building, Sports Complex & Gymnasium, Main Gate |
| **Indicative position** | Footprint position is approximate and must be verified on site | West Parking, South Parking |

Indoor rooms use two states:

| Badge | Meaning |
| ----- | ------- |
| **Verified label** | Number/name matches the AICTE area statement and/or a clearly printed plan label. |
| **Needs verification** | The room appears in the AICTE plan, but its label or exact position is partly unclear. |

The right-hand room panel lists each floor's open questions. Current `Needs verification` notes:

**Ground**

- Cafeteria 006-A vs canteen 006-B: the two labels overlap the language-room text on the scan.
- Room 013 number is inferred from the administration block; 012/014/016 are clear.
- Board Room 015 label is visible but merged with the accounts block in the OCR layer.

**First**

- Faculty room 106 and laboratory 108/109 labels are partly degraded where the A-wing stair
  overlaps text.
- Reference Section is printed without a room number.

**Second**

- Classroom 214 is printed on the plan but is not in the AICTE classroom table.
- Laboratory 205/205-A and rooms 206/207 split needs a site check.

**Third**

- Room 314 is printed on the plan but is not in the AICTE classroom table.
- Tutorial room 303-A and laboratory 305-A labels are partially legible.

**Fourth**

- Drawing Hall occupancy of 402/403 is taken from the area statement; the sheet prints
  “402 & 403” together.
- Fine-art room 414 number is only partly legible.

**Fifth**

- Room 535 label is degraded; confirm 535 vs 505.
- Studios 505/506 carry no readable pin position on the scan.

**Sixth**

- Seminar Hall 602 is listed in the area statement but cannot be located confidently on the sheet.
- Room 602-A use needs site confirmation.
- Principal Cabin 616 and toilet block labels are partly legible.

Other indoor caveats:

- Room data comes from the AICTE area-statement tables (PDF pages 3–6) cross-checked with printed
  labels. Where a name is listed but its position is unreadable, the room has no map pin.
- The scans are source-faithful, but they are **not** re-surveyed. Door swings, furniture and
  corridor widths shown are whatever the 2017 architect sheet shows.
- Room numbers printed on the sheet take priority over the area statement when they disagree.

What *was* not invented: no outdoor building, room, road, or boundary was added without a
corresponding feature in the supplied sources. Indoor rooms are only included when they appear in
the AICTE plan; uncertain entries are flagged instead of being given a made-up position.

### Sources supplied for this project

1. `satellite image.png` — Google Maps satellite screenshot (1600 × 781). Geography reference
   for the outdoor trace.
2. `AICTE Architect Plan.pdf` — 13 pages covering Ground to Sixth floor plans (approval
   `CE/2828/BPES/AL`, completion plan dated 23.03.2017, architect Pravin M. Gajeralwar). Source
   of the Phase 2 indoor floor plans and room inventory. Its text layer is partly garbled; room
   lists were cross-checked against the drawings and area-statement tables.
3. `reference image.png` — illustrated campus map (1520 × 1000). **Visual style only**; its
   geometry is unrelated to this campus.
4. `Smart_Campus_Features.txt` — product brief and feature roadmap.

Contact details shown in the app: `091372 24047` and <https://pvppcoe.ac.in>. Address and
plus code (`3V2H+59 Mumbai`) follow the supplied/public listing.

---

## Design notes

- Palette: warm paper background, deep green brand, amber/yellow buildings with orange edges,
  muted grey roads, beige paths, and layered greens for planting.
- Typography: Fraunces for display, Plus Jakarta Sans for UI (loaded from Google Fonts with
  system fallbacks; the app still works offline, with fallback fonts).
- The outdoor map deliberately keeps building labels on the canvas so the illustration reads
  without the side panels. Indoor plans retain their original printed labels.
- Panels are real React components; the SVGs only own geography.
- Selection and the indoor floor are reflected in the URL, so a location can be shared.
- On narrow screens the panels become drawers. The indoor floor toolbar shifts clear of an open
  drawer instead of being hidden underneath it.

## Accessibility

- Buildings are focusable SVG groups with `aria-label`; <kbd>Enter</kbd> / <kbd>Space</kbd>
  select them. Room pins are focusable in the same way.
- The map has an application role and a descriptive label; zoom controls have text labels.
- Search and filters are native controls; results are announced via `aria-live`.
- The data modal traps attention visually, closes on <kbd>Escape</kbd>, and is labelled as a
  dialog.
- The indoor exit button keeps a visible accessible name when its text is hidden on narrow
  screens.
- Focus outlines and reduced-motion preferences are respected.

---

## Roadmap (not built yet)

1. **Verify the indoor layer on site** — confirm every `Needs verification` room, pin position and
   the 006-A/006-B, 205/206/207, 402/403 and 535/505 splits.
2. **Verify the outdoor layer** — walk the campus, correct footprints, boundary, gates, parking
   bays, and confirm the Padmabhushan / sports building names.
3. **Accessibility & facilities layer** — ramps, lifts, accessible entrances, washrooms.
4. **Phase 3: QR codes and wayfinding** — QR entry points, “You are here”, outdoor-to-indoor
   routing, and step-free routes.
5. **Campus services** — timetables, events, notices, department pages, and emergency points.

## Editing the maps

Open `public/campus-map.svg` in Figma, Inkscape, Illustrator, or a code editor. Keep each
clickable place as a group with `data-building-id` and an `aria-label`. The app reloads the SVG
on refresh, so no rebuild is needed during development.

For indoor edits, change `scripts/indoor-source.mjs` (rooms, notes, anchors) and run
`npm run build:indoor`. To replace a plan image, update the crop rectangle and re-export the
matching `public/maps/base/<floor>-plan.jpg` before regenerating. Keep the verification notes in
sync with what is actually legible on the sheet.

---

*Phase 2 · Outdoor + indoor floor maps. One campus. One identity. One navigation system.*
