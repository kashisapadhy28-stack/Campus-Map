# QR production readiness

Status date: 16 December 2026
Registry: `public/data/qr-registry.json`
Per-record report: `docs/qr-production-readiness.csv`
Decode audit: `docs/qr-audit-report.csv`

## 1. What the registry contains

| Measure | Value |
| --- | --- |
| QR records | 161 |
| Campus records | 1 |
| Building records | 7 |
| Floor records | 7 |
| Room records | 146 |
| Buildings verified | 2 / 7 |
| Rooms verified | 92 / 146 |
| Rooms with a verified map pin | 111 / 146 |
| Rooms without a verified pin | 35 |
| Records marked for verification | 59 |
| Registry base URL | `http://127.0.0.1:5173` (development only) |

The registry is generated from the stable IDs in `public/data/buildings.json` and
`public/data/indoor.json`. No room, floor or building ID is invented by the QR
build.

## 2. Verification run

`npm run qr:verify` reproduces the audit:

```
161 records · 7 buildings · 7 floors · 146 rooms (111 pinned)
59 marked for verification · 3077 checks passed · 0 failed
```

Checks include: every asset decodes back to its expected URL, each URL is
unique, the deep link matches the record type, the SVG and PNG exist, and the
quiet zone is intact. The decoded result for every record is written to
`docs/qr-audit-report.csv`.

`npm run qr:report` writes `docs/qr-production-readiness.csv`, which adds a
blocking-issue column, target path, pin status and verification note per record.

## 3. Production commands

The build script refuses a production export without an explicit public HTTPS
base URL:

```
npm run qr:build:prod -- --base https://campus.example.edu
npm run qr:verify
npm run qr:report
```

On PowerShell the same can be driven by the environment:

```
$env:QR_BASE_URL = "https://campus.example.edu"
npm run qr:build:prod
```

Guardrails in `scripts/build-qr.mjs`:

- `--production` requires `--base` or `QR_BASE_URL`.
- The base URL must parse as HTTPS.
- Loopback hosts (`127.0.0.1`, `localhost`, `0.0.0.0`) are rejected.
- Development builds keep an explicit development environment flag.

## 4. Print specification

| Attribute | Specification |
| --- | --- |
| Minimum printed module size | 8 mm for the room plate, 10 mm for boards |
| Quiet zone | 4 modules, already baked into each SVG |
| Colour | Dark `#143D2C` on `#FFFDF8`; keep the dark modules dark in CMYK |
| Correction level | M |
| Format | Vector SVG for print, PNG only for screen previews |
| Recommended test | Decode from 300 mm and 600 mm at the final print size |

Readable minimum sizes follow the existing board sizes; no board may print the
QR smaller than the room-plate module size.

## 5. Blocking items before printing

1. **No public base URL.** The registry payloads point at
   `http://127.0.0.1:5173`. Printed codes would be dead. A campus-owned HTTPS
   host and a redirect policy must exist first.
2. **No physical scan testing.** No printed proof has been scanned at any
   distance; only PNG decode checks have run.
3. **Confidence gaps.** 5 of 7 buildings and 54 room labels still carry a
   verification badge. `docs/qr-production-readiness.csv` lists them per
   record.
4. **No material proof.** Matte laminate and acrylic samples can change
   contrast and glare; the board must be proofed before a full run.

## 6. URL change policy

Printed codes are permanent. If the production host changes later, keep the
old host alive with a permanent redirect to the new deep-link path. Never
reprint the family to fix a URL that can be redirected. Regenerate the registry
only when an ID, room number or floor assignment changes, then re-run
`npm run qr:verify` and `npm run qr:report` before releasing the print files.

## 7. Ready / not ready

- Ready: vector assets, unique payloads, deep links, registry page, per-record
  audit, production HTTPS guardrails.
- Not ready: printing, because the base URL is still development-only and no
  physical proof has been scanned.
