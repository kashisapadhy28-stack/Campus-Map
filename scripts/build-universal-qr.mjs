#!/usr/bin/env node
/**
 * Generate ONE standalone printable Universal Campus Wayfinding QR code
 * for placement across every floor and campus entrance.
 *
 * Output folder (kept separate from the live web UI): deliverables/
 *   - campus-wayfinder-qr.png
 *   - campus-wayfinder-qr.svg
 *   - campus-wayfinder-qr-poster.html
 *
 * Usage:
 *   npm run qr:universal
 *   npm run qr:universal -- --base https://campus.example.edu --production
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'
import QRCode from 'qrcode'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const outDir = path.join(root, 'deliverables')

function hasFlag(name) {
  return process.argv.includes(`--${name}`)
}

function readArg(name) {
  const prefix = `--${name}=`
  const inline = process.argv.find((arg) => arg.startsWith(prefix))
  if (inline) return inline.slice(prefix.length)
  const index = process.argv.indexOf(`--${name}`)
  if (index >= 0) {
    const next = process.argv[index + 1]
    if (next && !next.startsWith('--')) return next
  }
  return undefined
}

const requireProductionBase = hasFlag('production') || hasFlag('require-base')

function normaliseBase(value) {
  const fallback = 'http://127.0.0.1:5173'
  const supplied = (value || process.env.QR_BASE_URL || '').trim()
  if (requireProductionBase && !supplied) {
    throw new Error(
      'Production QR export requires an explicit public base URL via --base <url> or QR_BASE_URL.',
    )
  }
  const raw = supplied || fallback
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  let parsed
  try {
    parsed = new URL(withProtocol)
  } catch {
    throw new Error(`Invalid base URL supplied: "${raw}"`)
  }
  if (requireProductionBase) {
    if (parsed.protocol !== 'https:') {
      throw new Error(`Production QR base URL must use HTTPS (received "${parsed.href}").`)
    }
    if (/^(127\.0\.0\.1|localhost|0\.0\.0\.0)$/i.test(parsed.hostname)) {
      throw new Error(
        `Production QR base URL cannot point to localhost/loopback (received "${parsed.href}").`,
      )
    }
  }
  return withProtocol.replace(/\/+$/, '')
}

const baseUrl = normaliseBase(readArg('base'))
const targetUrl = `${baseUrl}/?src=qr`
const isDevelopment =
  /^https?:\/\/(127\.0\.0\.1|localhost|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(
    baseUrl,
  )

await mkdir(outDir, { recursive: true })

const qrOptions = {
  errorCorrectionLevel: 'H',
  margin: 4,
  color: { dark: '#143d2c', light: '#fffdf8' },
}

const svgContent = await QRCode.toString(targetUrl, {
  ...qrOptions,
  type: 'svg',
  width: 512,
})

const pngPath = path.join(outDir, 'campus-wayfinder-qr.png')
const svgPath = path.join(outDir, 'campus-wayfinder-qr.svg')
const posterPath = path.join(outDir, 'campus-wayfinder-qr-poster.html')

await writeFile(svgPath, svgContent, 'utf8')
await QRCode.toFile(pngPath, targetUrl, {
  ...qrOptions,
  width: 960,
})

// Verify the generated PNG actually decodes back to targetUrl.
const pngBuffer = await readFile(pngPath)
const png = PNG.sync.read(pngBuffer)
const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height, {
  inversionAttempts: 'dontInvert',
})
if (!decoded || decoded.data !== targetUrl) {
  throw new Error(
    `PNG decode verification failed: expected "${targetUrl}", got "${decoded?.data ?? 'null'}"`,
  )
}

const posterHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>VPPCOE&amp;VA Universal Campus Wayfinding QR Poster (A4 Print)</title>
  <style>
    @page { size: A4 portrait; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      background: #eceae2;
      color: #16241d;
      display: grid;
      place-items: center;
      min-height: 100vh;
    }
    .board {
      width: min(182mm, 100%);
      background: #fffdf8;
      border: 2px solid #143d2c;
      border-radius: 18px;
      padding: 28px 26px 22px;
      box-shadow: 0 18px 44px rgba(20, 61, 44, 0.14);
      text-align: center;
    }
    .kicker {
      margin: 0 0 6px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #2f7a58;
    }
    h1 {
      margin: 0;
      font-size: 28px;
      line-height: 1.12;
      color: #143d2c;
    }
    .sub {
      margin: 8px auto 0;
      max-width: 44ch;
      font-size: 14px;
      color: #4b5d53;
    }
    .qr-box {
      margin: 22px auto 16px;
      width: 280px;
      height: 280px;
      padding: 14px;
      border: 2px solid #143d2c;
      border-radius: 18px;
      background: #fffdf8;
      display: grid;
      place-items: center;
    }
    .qr-box svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .steps {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin: 18px 0 16px;
      text-align: left;
    }
    .step {
      padding: 12px;
      border: 1px solid #d9d6cc;
      border-radius: 12px;
      background: #f8f6ef;
    }
    .step strong {
      display: block;
      font-size: 12px;
      color: #143d2c;
      margin-bottom: 4px;
    }
    .step span {
      font-size: 11.5px;
      line-height: 1.4;
      color: #45564d;
    }
    .foot {
      border-top: 1px solid #e1ded4;
      padding-top: 12px;
      font-size: 11px;
      color: #5b6b63;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }
    .badge {
      padding: 3px 9px;
      border-radius: 999px;
      font-weight: 700;
      background: ${isDevelopment ? '#fef3c7' : '#dcfce7'};
      color: ${isDevelopment ? '#92400e' : '#166534'};
    }
    @media print {
      body { background: #fff; padding: 0; }
      .board { box-shadow: none; width: 100%; }
    }
  </style>
</head>
<body>
  <main class="board">
    <p class="kicker">PVPPCOE &amp; Visual Arts · One Campus · One Wayfinding System</p>
    <h1>Scan for Live Campus Navigation</h1>
    <p class="sub">Use this single QR code on any floor or entrance to see where you are and get step-by-step walking guidance.</p>
    <div class="qr-box">${svgContent}</div>
    <section class="steps">
      <div class="step">
        <strong>1. Scan QR Code</strong>
        <span>Open the link on your phone to launch the campus map directly.</span>
      </div>
      <div class="step">
        <strong>2. Set Your Location</strong>
        <span>Share GPS or pick your current floor (G–6) or building to drop the red You Are Here pin.</span>
      </div>
      <div class="step">
        <strong>3. Tap Menu (&#9776;)</strong>
        <span>Open Route &amp; Navigate, choose Outdoor or Indoor, pick your destination and follow the blue path.</span>
      </div>
    </section>
    <footer class="foot">
      <span>URL: <code>${targetUrl}</code></span>
      <span class="badge">${isDevelopment ? 'Development URL — pass --base & --production before printing' : 'Production verified URL'}</span>
    </footer>
  </main>
</body>
</html>
`

await writeFile(posterPath, posterHtml, 'utf8')

console.log(`Universal QR generated & decoded cleanly:`)
console.log(`  URL : ${targetUrl} (${isDevelopment ? 'development' : 'production'})`)
console.log(`  PNG : ${path.relative(root, pngPath)} (${png.width}x${png.height})`)
console.log(`  SVG : ${path.relative(root, svgPath)}`)
console.log(`  Print Poster : ${path.relative(root, posterPath)}`)
