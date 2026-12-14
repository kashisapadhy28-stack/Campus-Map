# Campus Navigator — PVPPCOE & Visual Arts

Phase 4 of the Smart Campus Identifier: the illustrated **outdoor campus map**, the **seven
indoor floor maps**, **smart search** and **outdoor directions** now share a **QR identification
layer** and a coordinated **physical signage family**.

The app is still a React + TypeScript interface driven by static JSON. Phase 4 adds a generated
QR registry with one destination per verified building, floor and room, QR panels inside the
existing information screens, deep-link handling for unknown IDs, and eight print-sized board
designs. It also proposes an accessibility and safety wayfinding system with an empty,
survey-first location contract. There is no backend and no account system: every code resolves
to a normal app URL.

> **Important:** the outdoor geometry is an approximate, stylised vector trace of the supplied
> satellite screenshot, and the indoor plans are scanned architect sheets. The route layer is
> honest about missing connectivity but is still **not a survey or navigation-grade dataset**.
> The signage sheets are design mockups; verify labels and entrances on site before fabrication.
> See [Data confidence](#data-confidence) before using any of it operationally.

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

The QR registry and every SVG/PNG asset are committed under `public/qr/`. Regenerate them after a
building, floor or room changes, or when the public base URL changes:

```bash
npm run qr:build                                  # writes public/data/qr-registry.json + public/qr/
npm run qr:build -- --base https://campus.example.edu
npm run qr:verify                                 # decodes every PNG and validates the registry
npm run qr:all                                    # build, then verify
```

`QR_BASE_URL` is also accepted as an environment variable. The build clears `public/qr/` first,
so deleted or renamed destinations cannot leave stale codes behind. Never hand-edit generated
assets or the registry.

---

## What works in Phase 3

### Outdoor map (Phase 1, unchanged)

- **Illustrated outdoor map** — top-down, north-up, drawn in SVG with yellow academic
  buildings, orange outlines, grey roads, beige footpaths, green landscaping, a sports turf,
  parking areas, the main gate, and surrounding context (Eastern Express Highway, service
  road, Sion–Chunabhatti Road, neighbouring buildings).
- **Pan and zoom** — drag to pan; scroll wheel or the `+` / `−` controls to zoom; reset to the
  whole campus; fullscreen.
- **Clickable places** — every mapped footprint is a keyboard-focusable SVG group. Selecting
  it highlights the footprint, fits the view to it, and loads its details.
- **Category filters** — Academic, Sports, Parking, Gate & access.
- **Right detail panel** — description, confidence badge, departments, facilities, entrances,
  contact links, and a per-floor directory for the main academic block.
- **Transparency modal** — sources, confidence key, routing caveats and the remaining
  verification list.
- **Responsive layout** — three columns on wide screens; the search and detail panels become
  overlays below 1120 px.
- **Deep links** — `?building=main-academic` selects a place on load; “Copy link” shares it.

### Indoor maps (Phase 2, unchanged)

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

### Smart search (Phase 3)

- **One index, four result kinds** — buildings/places, rooms, departments and facilities.
- **Partial and case-insensitive matching** — multi-word queries must all match what is
  recorded for the result. Searching `216`, `seminar`, `seminar hall`, `CEVA` or `library`
  works, and `MAIN` matches the same rooms as `main`.
- **Result metadata** — every row names its building. Room rows show the floor and room
  category, for example `216 · Seminar Hall` with `Main Academic Block · Second floor ·
  Amenity`. Facility rows show the floors mentioned in the approved facility note, or
  `Floor not recorded`; department rows do the same because `buildings.json` has no department
  floor assignment.
- **Suggestions while typing** — the left search panel groups results as you type. The
  directions pickers also show live suggestions with arrow-key, Enter and Escape support.
- **Correct destination opening** — a room result opens that floor and selects the room in the
  indoor map; a building, facility or department result opens the building panel on the
  outdoor map and highlights the footprint.
- **Category chips** still filter the outdoor building results; search is not limited to the
  currently visible category when you type a room, facility or department.

### Outdoor directions (Phase 3)

- **Choose any two mapped places** — the From picker lists the outdoor places; the To picker
  searches the full smart index (buildings, rooms, departments and facilities). The default
  start is the Main Gate.
- **Route on the approved map** — the selected path is drawn over the existing SVG with a
  start ring, a highlighted destination marker and an automatic fit to the route. Verified
  routes are solid green; routes that use indicative segments are dashed amber.
- **Verified paths only by default** — the planner uses footpaths, entrances and junctions
  that are drawn on the approved outdoor map. It does not cross grass, cut through a
  building, reuse building labels as paths, or invent a shortcut.
- **Optional indicative preview** — a clearly labelled checkbox adds the internal campus loop
  road and the unrecorded west-parking connector. Any such route shows a warning and a
  “Use verified paths only” action.
- **Honest failures** — when the approved map has no continuous verified link, the panel
  explains why, lists the missing evidence, and offers the indicative preview only if one
  actually exists.
- **Route steps** — start, each segment with a compass direction and the drawn edge label, the
  arrival entrance, and a separate indoor notice for room destinations. The map is explicitly
  not to scale, so **no distance or walking time is estimated**.
- **Swap and clear** — swap works between outdoor places; rooms cannot become an outdoor
  start, so the control disables itself. Clearing the route returns the map to the selected
  building.
- **Deep links** — `?mode=directions&from=main-gate&to=second-216` restores the planner,
  start and destination; `to` also accepts a building id.

### Indoor routing foundation and transitions (Phase 3)

- **Schema ready, routing disabled** — `navigation.json` already supports indoor nodes and
  edges, but it records `indoor.status: "unavailable"` because no verified corridor
  centerlines, door positions, staircase/lift positions or floor-served transitions exist.
- **No routes from label positions** — room pins are label anchors, not walkable positions.
  The planner never treats a pin as a corridor node and never draws a line inside a floor
  plan.
- **Outdoor-to-indoor destinations** — a room destination is routed to a verified entrance of
  its building, shows the building and floor, then offers **Open room on floor map**. The
  indoor leg is reported as unavailable with the exact missing data.
- **Building/floor transitions** — the UI shows the entrance reached and the destination
  floor. Staircase and lift transitions are not offered because no verified transition data
  exists.
- **Incomplete areas are named** — the directions panel and the data modal list the indoor
  graph items that need a site survey before room-to-room routing can be enabled.

### QR identification & physical wayfinding (Phase 4)

- **Generated, stable QR registry** — `public/data/qr-registry.json` holds 161 records: one
  visitor/campus code, seven building codes, seven floor codes and 146 room codes. Every record
  points at an existing stable ID and at exactly one deep link.
- **Building codes** — open the building panel with its name, departments, facilities, entrance
  notes and indoor floor directory. The panel embeds the same code that appears on the entrance
  board.
- **Floor codes** — reopen the correct building, floor and room-search directory. The floor
  panel embeds the floor code and the room directory remains searchable.
- **Room codes** — open the room detail and highlight its pin **only where a verified pin
  exists**. The 35 unpinned rooms open the directory record and explicitly state that no map
  marker is shown.
- **Status carried everywhere** — every registry record, QR panel and signage board uses the
  same confidence value as the source data. Two buildings are verified; Padmabhushan, the
  sports complex and the main gate are marked partial; both parking areas are marked indicative.
  Floors are verified as plan extracts, while 54 of the 146 room labels still need on-site
  confirmation.
- **QR panels in the app** — building, floor and room panels show the code, instruction, deep
  link, verification warning, SVG/PNG downloads, copy-link action and a link to the matching
  signage sheet.
- **Visitor flow** — `/?src=qr&visitor=1` opens the campus map with a welcome notice explaining
  search, buildings, floors and facilities. It does **not** claim step-free access; the visitor
  board repeats the outdoor-route caveat.
- **Honest deep links** — a QR or manual link with an unknown building, floor or room ID shows
  an explicit “QR destination not recognised” notice, removes only the invalid parameter and
  never silently selects a different destination. Unknown building IDs clear the dependent
  floor/room parameters too.
- **Registry page** — `?page=qr` lists every record with search, type/status filters, uniqueness
  health checks, base-URL warnings, the regeneration commands, per-record deep-link tests and
  SVG/PNG downloads.
- **Signage family** — `?page=signage` presents eight coordinated boards with mockups,
  production notes and print styles: A2 building entrance board, A3 floor directory,
  150 × 100 mm room plate, A3 department board, A2 visitor information board, 1,200 × 200 mm
  directional fingerpost, 200 × 200 mm regulatory plate and A2 temporary event board.
  Department boards reuse the building code because department floor locations are not recorded.
  Fingerpost arrows and distances are placeholders; they must be set from a surveyed walking
  route.
- **Proposed accessibility system** — `?page=accessibility` sets out 12 original pictograms,
  10 sign templates (step-free entrance, lift, accessible WC, first aid, emergency exit,
  assembly, refuge and more), a size/mounting table and a printable A4 field audit. It asserts
  **zero** campus accessibility locations: every template is marked “Needs campus verification”
  and the proposed record contract ships empty. It is a design proposal, not a compliance
  certificate or an emergency plan.
- **No backend** — the registry and assets are static files. The only runtime work is fetching
  the JSON and rendering the normal app routes.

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
│  ├─ qr/                     # Generated QR assets (161 SVG + 161 PNG), grouped by kind
│  │  ├─ campus/visitor.*
│  │  ├─ building/<buildingId>.*
│  │  ├─ floor/<buildingId>/<floorId>.*
│  │  └─ room/<buildingId>/<roomId>.*
│  └─ data/
│     ├─ campus.json          # Identity, address, map meta, sources, disclaimer
│     ├─ buildings.json       # Categories, places, facilities, quick links
│     ├─ indoor.json          # Floors, rooms, pins, verification notes
│     ├─ navigation.json      # Phase 3 walkable network, entrances, verification list
│     └─ qr-registry.json     # Phase 4 QR records, deep links, counts and statuses
├─ docs/
│  ├─ phase-4-qr-and-signage.md      # Registry, deep-link and signage design notes
│  └─ phase-4-verification.md        # Test log, counts and remaining caveats
├─ scripts/
│  ├─ indoor-source.mjs       # Authoritative floor/room/crop/anchor data
│  ├─ build-indoor.mjs        # Generates floor SVGs + indoor.json
│  ├─ build-qr.mjs            # Generates qr-registry.json + SVG/PNG assets
│  └─ verify-qr.mjs           # Decodes every PNG and checks registry integrity
├─ src/
│  ├─ App.tsx                 # Shell, layout state, selection, directions, deep links, toasts
│  ├─ types.ts                # Shared TypeScript types
│  ├─ hooks/
│  │  ├─ useCampusData.ts     # Loads the outdoor JSON files (base-URL aware)
│  │  ├─ useIndoorData.ts     # Loads indoor.json
│  │  ├─ useNavigationData.ts # Loads navigation.json
│  │  └─ useQrRegistry.ts     # Loads the Phase 4 QR registry
│  ├─ lib/
│  │  ├─ search.ts            # Shared index and partial/case-insensitive matching
│  │  └─ routing.ts           # Graph search, verified/indicative filtering, route steps
│  ├─ components/
│  │  ├─ CampusMap.tsx        # SVG fetch/inject, zoom/pan/fit, click + hover, route overlay
│  │  ├─ IndoorMap.tsx        # Per-floor SVG, floor tabs, zoom/pan, pins, hover
│  │  ├─ IndoorDirectory.tsx  # Floor chips, cross-floor room search, directory, floor QR
│  │  ├─ RoomPanel.tsx        # Floor overview / room detail / open questions / room QR
│  │  ├─ SearchPanel.tsx      # Smart grouped search, filters, quick links, facilities
│  │  ├─ DirectionsPanel.tsx  # From/To pickers, route summary, steps, failures, indoor status
│  │  ├─ ExploreTabs.tsx      # Search / Directions switch shared by both panels
│  │  ├─ BuildingPanel.tsx    # Directory, selected-place details, indoor CTA, building QR
│  │  ├─ DataModal.tsx        # Sources, confidence key, routing/QR caveats, verification list
│  │  ├─ QrCard.tsx           # Reusable QR image, status, download and copy actions
│  │  ├─ QrRegistryPage.tsx   # ?page=qr: searchable registry, filters, health, regeneration
│  │  ├─ SignagePage.tsx      # ?page=signage: eight boards, mockups, production schedule
│  │  ├─ AccessibilityPage.tsx # ?page=accessibility: proposed pictograms, templates, A4 audit
│  │  ├─ SafetyIcon.tsx       # Original accessibility and safety pictograms
│  │  ├─ Legend.tsx
│  │  ├─ ConfidenceBadge.tsx
│  │  └─ Icon.tsx             # Inline icon set
│  ├─ styles/
│  │  ├─ app.css              # Application layout, components and QR panels
│  │  ├─ qr-admin.css         # Registry page
│  │  ├─ signage.css          # Signage family, mockups and print styles
│  │  └─ accessibility.css    # Proposed accessibility system and A4 print checklist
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

Adding a place means: draw a group with a unique `data-building-id`, add a matching entry to
`buildings.json`, and add a `placeNodes` entry plus verified edges to `navigation.json` before
directions can reach it. No React changes are required for a new clickable footprint.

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

### How search and routing are wired

`src/lib/search.ts` builds one in-memory index from the three approved data files:

- one result per place in `buildings.json` (building/place);
- one result per facility and per department in `buildings.json`;
- one result per room in `indoor.json`, carrying `buildingId`, `floorId`, `floorLabel` and
  `roomId` so selection can open the exact floor and room.

Search lowercases both the query and a recorded `searchText` string. Terms are ANDed, so
`second floor library` only returns rows whose recorded text contains all three terms. The
sorter prefers title prefix matches, then title contains, then building name, with a stable
order by result kind.

`src/lib/routing.ts` plans routes from `navigation.json`:

- `placeNodes` maps each outdoor place id to one or more graph nodes. The Main Gate maps to the
  gate node; the main academic block maps to both the north and south entrance nodes; the turf
  and both car parks map to their drawn walkway/parking nodes.
- Nodes and edges are copied only from geometry that exists on the approved outdoor SVG. Edge
  geometry is the drawn centerline, so the route line follows the visible path.
- Dijkstra uses the drawn edge length as its weight and adds a 1.6× penalty to indicative
  edges, so verified segments are preferred when both are enabled.
- Verified-only is the default. Indicative edges are added only when the user explicitly turns
  them on.
- If no route exists, the planner returns the relevant verification items instead of a path.
- Each route is converted into steps from the edge labels plus a compass direction. No
  distance or time is calculated because the map has no scale.

Outdoor connectivity as currently recorded:

| Journey | Result |
| ------- | ------ |
| Main Gate → main academic north entrance | Verified route on the drawn gate walkway |
| Main Gate → main academic south entrance / central green | **No verified route**; the map draws no link from the gate side to the central green |
| Main Gate → Padmabhushan / Sports Complex | **No route**, even with indicative segments; the green walkway network is disconnected from the gate and loop road |
| Main Gate → Turf / South Parking | No verified route; an indicative route exists via the internal loop road and south-parking footpath |
| Main Gate → West Parking | Indicative only; `buildings.json` records access from the loop road but the connector is not drawn |

Indoor routing is a data-model and engine foundation, not a working indoor network. The
`indoor` block in `navigation.json` records `status: "unavailable"`, the reason, the missing
graph components, and an empty `floorTransitions` list. The UI reports this rather than drawing
a route through a room pin.

### How the QR registry and signage are wired

`scripts/build-qr.mjs` derives every record from the approved data, never from a separate list:

1. one `campus` record from `campus.json`;
2. one `building` record per entry in `buildings.json`;
3. one `floor` record per floor in `indoor.json`;
4. one `room` record per room in `indoor.json`.

Record IDs are deterministic: `qr-campus-visitor`, `qr-building-<buildingId>`,
`qr-floor-<buildingId>-<floorId>` and `qr-room-<buildingId>-<roomId>`. The deep link is the
canonical app URL with `src=qr`, for example
`/?building=main-academic&floor=second&room=second-216&src=qr`. The same path is encoded into
the SVG and PNG.

The generator writes `public/data/qr-registry.json` with the base URL, environment, counts,
statuses, verification text, floor/room metadata, asset paths and signage/admin routes. It then
renders dark-green QR modules on a warm-paper quiet zone (error correction M, four-module
margin) at 512 px, in both SVG and PNG.

`scripts/verify-qr.mjs` is the safety net:

- confirms every source building, floor and room has exactly one record;
- rejects duplicate IDs, QR contents, deep-link paths or asset paths;
- decodes every PNG with `jsqr` and compares the decoded text with the registry URL;
- confirms every target ID, floor association and room pin flag matches the source;
- fails if an unverified building or room is labelled verified;
- fails if an unpinned room does not warn that no marker is shown.

`useQrRegistry.ts` loads the JSON with the same base-URL-aware fetch helper as the other data
hooks. `QrCard.tsx` is the single presentation for codes inside the building, floor and room
panels. `QrRegistryPage.tsx` adds the searchable admin view and `SignagePage.tsx` renders the
eight boards from the same records, so a screen and a printed board can never disagree about the
destination.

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

Route segments add two more states:

| Badge | Meaning |
| ----- | ------- |
| **Verified walkable segment** | A footpath, entrance or connector drawn on the approved outdoor map and used by default. |
| **Indicative segment** | The internal loop road or the west-parking link. Drawn, but not verified for pedestrian use; opt-in only. |

QR records reuse the same source confidence values so a code cannot be more certain than the
data behind it:

| Badge | Meaning |
| ----- | ------- |
| **Verified** | The building/floor/room identity and link are confirmed. Safe to fabricate. |
| **Needs verification** | The destination exists, but its label, position or entrance is partly confirmed. Print only after an on-site check. |
| **Indicative** | The footprint position is approximate. Do not present it as an exact entrance location. |

Current QR counts: 161 records, 7 buildings (2 verified, 5 marked), 7 floors, 146 rooms
(111 with pins, 92 verified labels, 54 marked for verification). In total, 59 of the 161
records carry a visible verification warning. Department boards reuse the building code because
no department-to-floor mapping exists; they say so on the board.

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

What *was* not invented: no outdoor building, room, road, boundary, route node, shortcut or
indoor corridor was added without a corresponding feature in the supplied sources. Routes are
built only from drawn centerlines and recorded entrances; room pins are never used as walkable
positions. Uncertain entries are flagged instead of being given a made-up position.

### Remaining verification requirements

These items block authoritative routing and are also listed in the in-app data modal:

1. **South-campus walkable link** — the approved map draws no footpath between the main gate /
   north side and the central green. Confirm whether a walkable connection exists and where it
   runs before enabling gate-to-south-campus routes.
2. **Campus loop pedestrian status** — confirm footway position, crossings and vehicle
   restrictions on the internal loop road. It is currently indicative and opt-in.
3. **Building entrances** — confirm which main-academic entrance is open, step-free or
   accessible, and whether the south entrance actually connects to the central green walkway.
   Confirm the Padmabhushan and sports complex entrance positions.
4. **Indoor corridor graph** — record verified corridor centerlines for each floor.
5. **Indoor doors** — record door positions connecting rooms to corridors.
6. **Stairs and lifts** — record their positions and the floors each serves, including whether
   they are step-free.
7. **Indoor entrance nodes** — connect each building entrance to the ground-floor corridor.
8. **West parking access** — confirm the access link from the campus loop road; the connector is
   recorded in `buildings.json` but not drawn on the map.
9. **Facility and department floors** — `buildings.json` does not assign most facilities or any
   department to a floor. The search UI says `Floor not recorded` instead of guessing.
10. **Map scale** — walking distance and time stay disabled until the outdoor map has a verified
    scale.
11. **QR base URL** — the committed assets resolve to `http://127.0.0.1:5173`. Regenerate with the
    public campus domain before printing or distributing production codes.
12. **Entrance board positions** — confirm the exact wall, door swing, mounting height and
    weather exposure for each building entrance board on site.
13. **Room plate labels** — confirm the 54 room labels marked for verification, and decide which
    unpinned rooms should receive a plate at all. A plate never invents a map marker.
14. **Department floors** — assign departments to floors in `buildings.json` before a department
    board can deep-link to anything more specific than the building directory.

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

`navigation.json` is derived from the approved outdoor SVG plus the entrance and floor data in
`buildings.json` / `indoor.json`; it is not a new survey source.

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
- Panels are real React components; the SVGs only own geography. Route geometry is injected as
  a separate overlay group, so the approved map markup stays untouched.
- Search and directions share the same left panel and switch with a two-tab control, keeping the
  three-column shell and the mobile drawers unchanged.
- Selection, indoor floor/room and directions are reflected in the URL, so a location or route
  can be shared.
- On narrow screens the panels become drawers. The indoor floor toolbar shifts clear of an open
  drawer instead of being hidden underneath it.

## Accessibility

- Buildings are focusable SVG groups with `aria-label`; <kbd>Enter</kbd> / <kbd>Space</kbd>
  select them. Room pins are focusable in the same way.
- The map has an application role and a descriptive label; zoom controls have text labels. When
  a route is shown, the map label names the route endpoints.
- Search and filters are native controls; results are announced via `aria-live`. The From/To
  fields are comboboxes with listed options and keyboard support.
- Route failures, the indicative-route warning and the indoor-routing notice are exposed as
  status text rather than colour alone.
- The data modal traps attention visually, closes on <kbd>Escape</kbd>, and is labelled as a
  dialog.
- QR panels pair every code with a written instruction and the full deep link; the scan is
  never the only way to reach the destination. Verification status is stated in text, not by
  colour alone.
- The QR registry and signage pages use native search, buttons, tables and headings; the QR
  image alt text names its destination.
- Focus outlines and reduced-motion preferences are respected. The signage CSS includes print
  styles and requests exact colour reproduction, but physical contrast still needs a test print.

---

## Roadmap (not built yet)

1. **Survey the outdoor routing layer** — resolve the remaining verification requirements,
   especially the south-campus link, entrance status and loop-road footway.
2. **Survey the indoor routing layer** — draw corridor centerlines, doors, stairs and lifts,
   then connect building entrances to the ground floor. Only then enable indoor routes.
3. **“You are here” markers** — not started. Requires fixed, verified entry points; the Phase 4
   codes identify a destination but do not locate the visitor.
4. **Voice navigation** — not started.
5. **Campus services** — timetables, events, notices, department pages, and emergency points.

## Phase 4 documents

- [`docs/phase-4-qr-and-signage.md`](docs/phase-4-qr-and-signage.md) — registry schema, deep-link
  rules, signage system, print production and regeneration.
- [`docs/phase-4-verification.md`](docs/phase-4-verification.md) — test log, counts, lint/build
  results and the caveats that remain.

## Editing the maps

Open `public/campus-map.svg` in Figma, Inkscape, Illustrator, or a code editor. Keep each
clickable place as a group with `data-building-id` and an `aria-label`. The app reloads the SVG
on refresh, so no rebuild is needed during development.

For indoor edits, change `scripts/indoor-source.mjs` (rooms, notes, anchors) and run
`npm run build:indoor`. To replace a plan image, update the crop rectangle and re-export the
matching `public/maps/base/<floor>-plan.jpg` before regenerating. Keep the verification notes in
sync with what is actually legible on the sheet.

For routing edits, add a node only where the approved SVG has a real feature, and add an edge
only where the approved SVG draws a continuous path between those nodes. Use
`confidence: "verified"` only for drawn pedestrian paths and entrances; use `"indicative"` for
roads or links whose pedestrian use is unconfirmed. Keep `navigation.json`'s `verification`
list and this README in sync.

---

*Phase 4 · QR identification, the physical signage family, a proposed accessibility and safety
system, and an honest survey-first data model. The original Phase 5 roadmap items remain
unbuilt.*
