# Phase 4 — Verification report

Date: 10 December 2026
Scope: QR identification, structured registry, deep links, visitor flow, five-board signage
family, and regression checks on the Phase 1–3 map, search and directions.

## Result

**Pass with caveats.** All automated checks pass and every tested destination resolves to the
intended screen. Physical fabrication, phone-camera scanning at each wall location and the
remaining Phase 3 survey items are explicitly not verified.

## Automated checks

| Check | Command | Result |
| ----- | ------- | ------ |
| QR build | `npm run qr:build` | 161 records; 161 SVG + 161 PNG assets |
| QR decode + registry integrity | `npm run qr:verify` | 2,755 checks passed, 0 failed |
| TypeScript + production build | `npm run build` | Passed |
| Lint | `npm run lint` | Passed (0 errors, 0 warnings) |

### Registry integrity

The verifier confirmed:

- 1 visitor/campus record, 7 building records, 7 floor records and 146 room records;
- every record ID, QR content, deep-link path and asset path is unique;
- every PNG decodes to the exact URL stored in its record;
- every SVG exists and is valid;
- every building, floor and room ID exists in `buildings.json` / `indoor.json`;
- floor room and pin counts match the indoor source;
- 2 buildings are verified and 5 carry a non-verified status;
- 92 room labels are verified and 54 are marked for verification;
- 111 rooms have pins and 35 do not;
- all 59 non-verified records carry a verification note;
- every unpinned room warns that no map marker is shown.

Counts from the generated registry:

```text
total: 161
buildings: 7 (2 verified, 5 marked)
floors: 7
rooms: 146 (111 pinned, 92 verified labels, 54 marked)
markedUnverified: 59
```

## Browser tests

Browser: in-app Chromium tab. Desktop viewport measured 1000 × 700 CSS px, which exercises the
compact drawer layout. Mobile layouts were inspected through a 390 × 844 px same-origin iframe
harness; this changes the media-query viewport but is not a physical phone.

| Scenario | URL | Expected | Result |
| -------- | --- | -------- | ------ |
| Main map regression | `/` | Map, search, directions and legend render | Pass |
| Building QR destination | `/?building=main-academic&src=qr` | Building panel, departments, facilities, floor directory, QR card, scan notice | Pass |
| Floor QR destination | `/?building=main-academic&floor=second&src=qr` | Second-floor directory, room search, floor QR card | Pass |
| Pinned room QR | `/?building=main-academic&floor=second&room=second-216&src=qr` | Room details, highlighted pin, room plate, scan notice | Pass |
| Unpinned room QR | `/?building=main-academic&floor=ground&room=ground-002&src=qr` | Directory record only, explicit no-pin warning, zero map markers | Pass |
| Visitor QR | `/?src=qr&visitor=1` | Campus map + welcome/search notice | Pass |
| Unknown building | `/?building=ghost-building&src=qr` | “QR destination not recognised”, invalid param removed, no selection | Pass |
| Unknown floor | `/?building=main-academic&floor=ghost&src=qr` | Warning, floor param removed, building remains | Pass |
| Unknown room | `/?building=main-academic&floor=ground&room=ghost-room&src=qr` | Warning, room param removed, floor directory remains | Pass |
| Registry page | `/?page=qr` | 161 records, uniqueness health, base URL, filters | Pass |
| Registry filters | Building + “seminar” | 7 building rows; 1 matching row | Pass |
| Signage page | `/?page=signage` | 5 sheets, 5 placement mockups, 9 QR panels loaded | Pass |
| Mobile QR page | 390 px harness, `?page=qr` | Single-column stats, wrapped header, readable rows | Pass |
| Mobile signage | 390 px harness, `?page=signage` | Stacked header, fluid boards, readable room plate | Pass |
| Search regression | Query `seminar 216` | Result opens Second floor, Room 216, pin highlighted | Pass |
| Directions regression | Directions to Room 216 | Verified gate→north-entrance route, 4 steps, indoor leg reported unavailable | Pass |
| Console errors | All above | No uncaught errors | Pass |

Additional observations:

- QR images loaded from the generated SVGs in all panels and mockups.
- The registry health block reported 161/161 unique IDs, destinations and deep links.
- Invalid IDs produced visible warning notices instead of redirecting to another place.
- Opening a QR destination on the compact layout correctly opened the relevant drawer.
- The unpinned room page rendered no active room marker.

## Signage review

Five boards were rendered and inspected at desktop and 390 px widths:

1. Building entrance board (A2 portrait)
2. Floor directory board (A3 portrait)
3. Room plate (150 × 100 mm landscape)
4. Department board (A3 landscape)
5. Visitor information board (A2 landscape)

Each board was checked for identity, hierarchy, readable instructions, status treatment and QR
placement. The room plate QR was enlarged to 22% of the plate width so the printed code stays
above the 30 mm minimum recommended in the design notes.

Not verified:

- a physical print proof, paper stock, laminate and ink contrast;
- scan range under real campus lighting;
- wall access, door swing, mounting height and fire regulations;
- whether the chosen entrance walls are the actual visitor entrances.

The print stylesheet is present and the print action is wired, but no printer was exercised in
the browser harness.

## Regression checks

- Outdoor map selection, building details, share link and category legend still render.
- Indoor floor switching, floor tabs, room search and room panel still work.
- Smart search was re-tested with `seminar 216`: the result opened the Second floor and Room
  216 with its pin highlighted.
- Directions were re-tested from Main Gate to Room 216: one verified walkway segment, four
  route steps, the outdoor route ended at the north entrance, and the missing indoor leg was
  reported instead of drawn.
- `?building=` URL synchronisation still updates after selection.
- Existing dark-green/cream design language is preserved; QR panels reuse the same tokens.

## Remaining caveats

These are carried forward from Phase 1–3 and Phase 4 and must not be read as resolved:

1. The committed QR assets point at `http://127.0.0.1:5173`; production signage requires
   regeneration with the public domain.
2. No physical phone-camera scan was performed. PNG decoding with `jsqr` proves the encoded
   content, not camera behaviour on a wall.
3. Entrance accessibility and step-free routes are unverified. No board claims full
   accessibility.
4. The 54 room labels marked for verification still need an on-site check; 35 rooms have no pin
   and therefore no map highlight.
5. Department floor locations are not recorded, so department boards use the building code.
6. The south-campus footpath, loop-road pedestrian status, indoor corridor/door/stair/lift graph,
   entrance positions, west-parking link, facility/department floors and map scale remain
   unresolved from Phase 3.
7. Signage mockups are illustrative, not site photographs.

## Approval gate

Phase 4 is ready for review. Phase 5 must not start until this report, the registry, the QR
assets, the signage family and the browser preview are reviewed and approved.
