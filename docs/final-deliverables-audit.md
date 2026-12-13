# Final Deliverables Audit — Campus Navigator

**Date:** 13 December 2026  
**Scope:** Outdoor interactive map, seven indoor floor maps, smart search/navigation, final map artwork, outdoor signage, indoor signage, accessibility/safety graphics, realistic campus mockups.  
**Method:** Source and data inspection, live browser checks at `http://127.0.0.1:5173`, mobile 390 × 844 iframe check, `npm run lint`, `npm run build`, `npm run qr:verify`.  
**Status:** Audit only. No application code was changed. Phase 5 is not started.

---

## 1. Verdict

The project is a strong, honest **working prototype**, but it is **not yet a final production package**. Two deliverables are working at prototype level: the outdoor interactive map and the seven indoor floor maps. Five are partial: smart navigation, final map artwork, outdoor signage, indoor signage and mockups. One is missing: accessibility and safety graphics.

The largest gaps are:

1. **No accessibility or safety graphic system** — no accessible-route, entrance, lift, exit, assembly-point or emergency graphics.
2. **Signage is not production-ready** — A2 boards print on A3 pages, the room plate is not 150 × 100 mm, and the building/floor boards leave 35–43% of the sheet empty.
3. **Mockups are CSS illustrations, not realistic renders** — the page itself says “not site photographs.”
4. **The outdoor signage family has no directional/totem/parking/gate-map board.**
5. **The indoor signage family has no stair, lift, restroom, exit or accessibility signs.**
6. **The map is a stylised trace, not a surveyed final artwork**, and has no scale, print master or high-resolution export.
7. **Search and navigation are outdoor-only** — indoor routing and accessible routing are explicitly unavailable.
8. **Map filters do not filter the map** — selecting “Sports” changes search results but leaves all seven footprints and all seven directory cards visible.

---

## 2. Scorecard

| # | Deliverable | Status | Short verdict |
|---|---|---|---|
| 1 | Outdoor interactive campus map | ✅ Working prototype | Pan, zoom, fullscreen, selection, deep links and filters work; map is building-level only and not survey-grade. |
| 2 | Seven indoor floor maps | ✅ Working prototype | All 7 floors render with 111 pins; 35 rooms unpinned, 54 labels unverified, no indoor routing graph. |
| 3 | Smart search and navigation | 🟡 Partial | Search is strong across 4 result kinds; outdoor routing is honest but limited; indoor and accessible routing are unavailable. |
| 4 | Final campus map artwork | 🟡 Partial | `campus-map.svg` exists and is usable, but it is a stylised trace, not a final surveyed or print-ready artwork. |
| 5 | Outdoor signage designs | 🟡 Partial | Two outdoor boards exist (building entrance, visitor information); no directional, parking, gate-map or campus-map board. |
| 6 | Indoor signage designs | 🟡 Partial | Three indoor boards exist (floor directory, room plate, department board); missing stair/lift/restroom/exit/accessibility signs and correct print sizes. |
| 7 | Accessibility and safety graphics | ❌ Missing | No visual accessibility/safety system, no emergency mode, no exits/assembly points, no accessible-route graphics. |
| 8 | Realistic campus mockups | 🟡 Partial | Five CSS scene mockups exist, but they are explicitly illustrative, not photoreal or site-accurate. |

---

## 3. Detailed findings

### 3.1 Outdoor interactive campus map — ✅ Working prototype

**What exists**

- `public/campus-map.svg` — 1600 × 1000 SVG, 37 KB, 115 groups.
- 7 clickable places: main academic block, Padmabhushan, sports complex, turf, west parking, south parking, main gate.
- 2 verified buildings, 3 partial, 2 indicative.
- Pan, wheel zoom, `+`/`−`, fit-to-campus, fullscreen.
- Category chips: All 7, Academic 2, Sports 2, Parking 2, Gate & access 1.
- Building selection highlights and fits the footprint, then opens a detail panel.
- Building detail includes description, confidence, departments, facilities, entrances, contact links, floor directory, QR panel.
- Deep links such as `?building=main-academic` work.
- Invalid building IDs show an explicit “This link could not be matched” notice and do not guess a destination.

**Verified in browser**

- Zoom changed the map viewBox from `160 100 1280 800` to `288 180 1024 640`.
- Selecting the main academic block opened its panel, indoor CTA, QR panel and floor directory.
- No console errors on the map page.

**Gaps**

- The map is **building-level only**. There are 7 `data-building-id` groups and no facility/department markers. The feature brief asks for building, department and facility markers.
- Category chips filter the **search result list only**. With “Sports” active, the map still showed all 7 footprints and the right-hand directory still showed all 7 places.
- All 7 buildings have `photo: null`; the detail panel shows “No verified photograph supplied.” The identification experience relies on placeholders.
- No “you are here” marker.
- No entrance/exit symbols as a distinct layer; entrances are described in the detail panel and route graph.
- No scale, distance or walking time. The app says this is deliberate.
- Geometry is a stylised trace of a satellite screenshot, not a survey or CAD drawing.

**Verdict:** Works well as an interactive prototype; not yet the full “building + department + facility marker” map described in the feature brief.

---

### 3.2 Seven indoor floor maps — ✅ Working prototype

**What exists**

- 7 SVGs: `floor-ground.svg` through `floor-sixth.svg`.
- Each SVG embeds one crop of the AICTE architect plan; geometry is not redrawn.
- 146 rooms total; 111 pinned; 35 unpinned.
- 92 verified labels; 54 marked for verification.
- Per-floor pins: Ground 23, First 13, Second 16, Third 14, Fourth 16, Fifth 12, Sixth 17.
- Floor tabs, cross-floor room search, room panel, floor directory and floor QR codes.
- Room markers are focusable and open room details.
- Unpinned rooms open a directory record and say “Position not pinned”; no marker is drawn.

**Verified in browser**

- All 7 floors rendered with the expected pin counts and viewBoxes.
- Room 216 (Seminar Hall) opened on the second floor with its pin selected.
- Room 002 (Central Stores, unpinned) opened with “Position not pinned” and no marker.
- No console errors.

**Gaps**

- Indoor data exists **only for the main academic block**. The other six outdoor places have no indoor maps.
- 35 rooms have no pin; 54 room labels need on-site verification.
- No verified corridor centerlines, door positions, staircase/lift positions or floor-served transitions.
- `navigation.json` explicitly has `indoor.status: "unavailable"`.
- No accessible-route, ramp or lift information.
- The plans are 2017 architect sheets, not a current survey; door swings, furniture and corridor widths are as printed.
- Some labels are degraded or ambiguous (e.g. 006-A/006-B, 216, 535 vs 505).

**Verdict:** The seven-floor viewer is real and usable, but the indoor navigation dataset is not complete enough for routing or accessibility claims.

---

### 3.3 Smart search and navigation — 🟡 Partial

**Search — strong**

The index contains 4 result kinds: building, facility, department, room.

Verified examples:

- `seminar` → 4 results: building, 2 rooms (216, 602), 1 facility.
- `216` → 2 results: building and Room 216.
- `library` → 6 results: building, 4 rooms, 1 facility.
- `visual arts` → 2 results: building and department.
- `first aid` → 3 results: building, First Aid Room 018, facility.

Selecting Room 216 from search opened the second floor and selected the room. Partial and case-insensitive matching works.

**Navigation — limited**

- 23 nodes, 23 edges: 15 verified, 8 indicative.
- Main Gate → Seminar Hall 216: a verified outdoor route to the north entrance, then an explicit “indoor route not available” notice.
- Main Gate → Padmabhushan: honest failure because the approved map has no continuous walkable link.
- Main Gate → West Parking: no verified route, but an opt-in “Preview indicative route” via the campus loop.
- No distance or walking time because the map is not to scale.
- No indoor turn-by-turn, no stairs/lifts, no accessible route.

**Gaps**

- Navigation is outdoor-only in practice.
- No wheelchair-accessible route option.
- No indoor floor transitions.
- No distance/time.
- No facility/department floor assignment, so results say “Floor not recorded.”
- The map filter does not change the route planner’s visible map.

**Verdict:** Search is a genuine strength. Navigation is honest and well-explained, but it is not the full “shortest valid route + indoor + accessible” feature described in the brief.

---

### 3.4 Final campus map artwork — 🟡 Partial

**What exists**

- `public/campus-map.svg` is the source of truth.
- 1600 × 1000 viewBox, 37,019 bytes, 115 groups.
- 7 building groups, 6 drawn footpath fills, context roads, landscaping, parking, gate, turf.
- Labels and styling are embedded in the SVG.
- The visitor board reuses a small map overview.

**Gaps**

- The SVG description calls it “a stylised top-down illustrated campus map traced from the supplied satellite screenshot.”
- The README says it is “an approximate, stylised vector trace” and “not a survey or navigation-grade dataset.”
- No scale bar, verified dimensions or distance calibration.
- No separate print master, PDF, high-resolution export or bleed/crop setup.
- No surveyed building footprints; the supplied satellite screenshot is the visual reference, not a measured source.
- No final approval/version artifact for the artwork.
- The map is 1600 × 1000 while the supplied satellite screenshot is 1600 × 781; some context is illustrative rather than traced.
- No building photographs or final identification imagery.

**Verdict:** Visually coherent and usable as a prototype map, but calling it “final artwork” overstates its status. It is a final-looking prototype, not a final production or survey deliverable.

---

### 3.5 Outdoor signage designs — 🟡 Partial

**What exists**

The five-board family contains two outdoor boards:

1. **A · Building entrance board** — A2 portrait, building identity, facilities, departments, QR.
2. **E · Visitor information board** — A2 landscape, campus welcome, destinations, map thumbnail, visitor QR.

Both use the same identity system, QR construction rules and verification states. The visitor board includes an accessibility caveat and says the map is not to scale.

**Gaps**

- No dedicated **directional signage**: no arrow signs, corridor signs, gate signs, parking signs or “this way” totems.
- No standalone **campus map board** with “you are here.”
- No parking wayfinding board, even though two parking areas are mapped.
- No gate/security directional board beyond the visitor kiosk board.
- No illuminated/exterior specification, weatherproofing detail or fixings schedule beyond a short placement note.
- No physical print proof, material sample or scan-range test.
- Building entrance and visitor boards are A2, but the print CSS uses A3 pages (see 3.6 and 4.1).

**Verdict:** Two good outdoor board designs, not a complete outdoor wayfinding system.

---

### 3.6 Indoor signage designs — 🟡 Partial

**What exists**

Three indoor boards:

1. **B · Floor directory** — A3 portrait, floor plan extract, room directory, floor QR.
2. **C · Room plate** — 150 × 100 mm landscape, room number/name, room QR, pin status.
3. **D · Department information board** — A3 landscape, department name, building directory QR.

The room plate repeats the room number and name in large type, so the QR is not the only way to identify the room. The floor and department boards carry verification states.

**Gaps**

- No stair, lift, restroom, exit, first-aid or accessibility signage.
- No corridor directional signs.
- No “floor level” signs at stair/lift landings.
- No tactile/braille plate design; the page mentions mounting but not tactile lettering or braille.
- Only one sample floor board (Second) and one sample room plate (216); not a generated set for all 7 floors or all 146 rooms.
- Department board routes to the building directory because department floors are not recorded.
- **Print size mismatch:** the room plate print rule uses 64% of an A3 landscape page, approximately **269 × 179 mm**, not 150 × 100 mm.
- **Large blank areas:** the building board’s footer ends at 555 px of a 982 px sheet (~43% blank below); the floor board’s footer ends at 640 px of 981 px (~35% blank). The lower part of both posters is empty.
- No bleed, crop marks, colour profile or material/finish specification beyond matte laminate.

**Verdict:** Good board templates with real content, but not a complete indoor signage family and not print-size accurate.

---

### 3.7 Accessibility and safety graphics — ❌ Missing

**What exists**

Software accessibility work:

- Focusable SVG buildings and room pins.
- `aria-label` and `aria-live` announcements.
- Keyboard support for maps, search and directions.
- Focus-visible outlines.
- `prefers-reduced-motion` support.
- Status text, not colour alone.
- Dialog labelled and Escape-closable.
- QR panels pair every code with a written instruction and full URL.

**What is missing**

- No high-contrast mode or contrast toggle.
- No larger-text / font-scale control.
- No screen-reader-specific mode or voice guidance.
- No wheelchair/accessible-route graphics.
- No accessible entrance, ramp or lift symbols.
- No emergency mode.
- No emergency exit or assembly-point graphics.
- No first-aid/safety wayfinding board, despite a First Aid Room (018) existing in the data.
- No emergency contact board or “what to do” panel.
- No tactile/braille signage.
- No signage for restrooms, stairs, lifts or refuge areas.
- No accessible route data: `navigation.json` lists “Accessible-route and lift information” as missing.

**Verdict:** The app has good baseline digital accessibility, but the requested **accessibility and safety graphics** do not exist. This is the clearest missing deliverable.

---

### 3.8 Realistic campus mockups — 🟡 Partial

**What exists**

Five placement mockups on `?page=signage`:

1. Main academic north entrance.
2. Second-floor lift lobby.
3. Seminar Hall 216 door.
4. Visual Arts department reception.
5. Main gate visitor kiosk.

They show board scale, mounting height and intended placement. They are built from CSS shapes, gradients and shadows. The page explicitly says: “Illustrative scene mockups, not site photographs.”

**Gaps**

- No photoreal renders, 3D scenes or photo composites.
- No people, furniture detail or realistic lighting/materials beyond simple CSS gradients.
- No actual campus photograph used as the mounting context.
- The board blank-space problem is visible inside the mockups, especially the entrance board.
- No mockups for directional signage, parking signs, emergency/accessibility signs or indoor corridor signs.
- No mockup of the map/QR experience on a phone.
- No environmental durability/weathering mockup.

**Verdict:** Useful concept mockups; not “realistic campus mockups” in the presentation-render sense.

---

## 4. Cross-cutting issues

### 4.1 Print specification mismatch

The board family labels:

- Building entrance: A2 portrait (420 × 594 mm)
- Visitor information: A2 landscape (594 × 420 mm)
- Floor directory: A3 portrait
- Department board: A3 landscape
- Room plate: 150 × 100 mm

The print CSS defines only:

```css
@page portrait-page { size: A3 portrait; margin: 0; }
@page landscape-page { size: A3 landscape; margin: 0; }
```

So the two A2 boards are printed on A3 pages, and the room plate is scaled to roughly 269 × 179 mm. The on-screen labels and the print output do not agree. This must be fixed before fabrication.

### 4.2 Board composition

Measured in the live gallery:

| Board | Sheet height | Footer bottom | Empty below footer |
|---|---:|---:|---:|
| Building entrance | 982 px | 555 px | ~43% |
| Floor directory | 981 px | 640 px | ~35% |
| Department | 618 px | 554 px | ~10% |
| Visitor | 618 px | 581 px | ~6% |

The building and floor boards look unfinished because the content sits in the top half and the footer floats mid-sheet. The mockups reproduce this, which weakens the “realistic” impression.

### 4.3 Mobile layout

A 390 × 844 same-origin iframe check showed:

- No horizontal page overflow.
- The header wordmark was clipped (“Camp Navig…”).
- The map sat in large empty vertical bands because the 16:10 map is letterboxed in a tall viewport.
- Search and details become drawers/icons, but the first screen is mostly empty map chrome.

This is usable but not polished enough for a final mobile demo.

### 4.4 QR base URL

The committed registry and QR assets resolve to `http://127.0.0.1:5173`. Printed codes will not work off the development machine until regenerated with the public URL:

```bash
npm run qr:build -- --base https://your-public-url
```

### 4.5 Data confidence

- 59 of 161 QR records carry a verification warning.
- 35 rooms have no pin.
- 54 room labels need on-site confirmation.
- Building entrance positions and step-free access are unverified.
- The indoor corridor/door/stair/lift graph is missing.
- The map is not to scale.

The app is transparent about all of this, which is good, but it means the package is not yet “final” in the operational sense.

---

## 5. Checks run

| Check | Result |
|---|---|
| `npm run lint` | Passed — 0 errors, 0 warnings |
| `npm run build` | Passed — 53 modules, production bundle built |
| `npm run qr:verify` | 161 records, 2,755 checks passed, 0 failed |
| Outdoor map | 7 places, zoom/pan controls, selection, deep links, no console errors |
| Indoor maps | All 7 floors rendered; 111 pins; room 216 and unpinned room 002 tested |
| Smart search | 5 query cases passed across buildings, rooms, facilities and departments |
| Directions | Verified route, honest failure, indicative preview notice tested |
| Invalid IDs | Building/floor/room links rejected with explicit notices |
| Signage | 5 boards, 5 mockups, QR images loaded, no console errors |
| Mobile | 390 × 844 iframe: no horizontal overflow; header clipping and map letterboxing found |
| Print | CSS inspected; A2/A3 and room-plate size mismatches found |
| Accessibility/safety | No high-contrast, text-size, emergency, exit/assembly or accessible-route graphics found |

---

## 6. Recommended fix order

### P0 — must fix before calling the package final

1. **Add accessibility and safety graphics**
   - Accessible entrance/route, ramp, lift, toilet, seating and assistance symbols.
   - Emergency exits, assembly points, first-aid and emergency contacts.
   - A safety/emergency board and an accessible-route board.
   - High-contrast and larger-text controls if the digital accessibility claim is kept.

2. **Fix print production**
   - Use A2 page boxes for A2 boards and A3 for A3 boards.
   - Set the room plate to exactly 150 × 100 mm.
   - Add bleed, crop marks, colour profile and material/finish notes.
   - Fill the building and floor sheets; remove the 35–43% empty lower area.

3. **Add the missing signage types**
   - Outdoor: directional/totem, parking, gate and campus-map/“you are here” boards.
   - Indoor: stair, lift, restroom, exit, first-aid and accessibility signs.

### P1 — needed for a convincing final presentation

4. **Replace CSS mockups with realistic renders or photo composites** showing the boards in the actual entrance, corridor, classroom and gate contexts.
5. **Add facility/department markers to the map** and make category filters affect the map and directory, not only search results.
6. **Add verified building photographs** or clearly labelled final illustration placeholders.
7. **Polish the mobile header and map framing.**

### P2 — data and verification

8. Survey the south-campus link, loop-road footway, entrances and step-free access.
9. Record indoor corridors, doors, stairs, lifts and accessible routes before enabling indoor routing.
10. Confirm the 54 marked room labels and decide which of the 35 unpinned rooms should receive plates.
11. Regenerate QR assets with the public campus URL before printing.

---

## 7. Bottom line

The project already demonstrates the core idea well: one campus identity, an interactive map, seven floor plans, smart search and a QR/signage system that is honest about uncertainty. What it does **not** yet have is the **final production layer**: accessibility/safety graphics, print-correct signage, realistic mockups, complete outdoor/indoor sign types, and a surveyed final map artwork.

That is why the earlier “Request changes” decision is reasonable. The next phase should close these gaps rather than add new modules.
