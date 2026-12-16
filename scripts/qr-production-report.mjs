#!/usr/bin/env node
/**
 * Phase 8 - QR production readiness report.
 *
 * Reads the generated registry and writes a per-record CSV plus a summary so a
 * fabricator and the campus team can see exactly what is ready to print and
 * what still needs a verification signature.
 *
 * Usage:
 *   node scripts/qr-production-report.mjs
 *   npm run qr:report
 *
 * Outputs:
 *   docs/qr-production-readiness.csv
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const registryPath = path.join(root, 'public', 'data', 'qr-registry.json')
const outputPath = path.join(root, 'docs', 'qr-production-readiness.csv')

const registry = JSON.parse(await readFile(registryPath, 'utf8'))
const isDevelopment = registry.environment === 'development' || /127\.0\.0\.1|localhost/i.test(registry.baseUrl)

const COLUMNS = [
  'QR ID',
  'Kind',
  'Label',
  'Target',
  'Confidence',
  'Has map pin',
  'Payload',
  'PNG asset',
  'SVG asset',
  'Blocking issue',
  'Verification note',
]

function targetOf(record) {
  if (record.kind === 'campus') return 'Campus map'
  if (record.kind === 'building') return record.buildingId ?? ''
  if (record.kind === 'floor') return `${record.buildingId ?? ''} / ${record.floorId ?? ''}`
  if (record.kind === 'room') {
    return `${record.buildingId ?? ''} / ${record.floorId ?? ''} / ${record.number ?? record.roomId ?? ''}`
  }
  return record.targetId ?? ''
}

function blockingIssues(record) {
  const issues = []
  if (isDevelopment) issues.push('Payload uses the local development URL')
  if (record.status && record.status !== 'verified') issues.push(`Record confidence: ${record.status}`)
  if (record.kind === 'room' && record.hasPin === false) issues.push('No verified room pin')
  return issues.join('; ')
}

function csvCell(value) {
  const text = value === null || value === undefined ? '' : String(value)
  return `"${text.replace(/"/g, '""')}"`
}

const rows = registry.records.map((record) => [
  record.id,
  record.kind,
  record.label ?? '',
  targetOf(record),
  record.status ?? '',
  record.kind === 'room' ? (record.hasPin ? 'yes' : 'no') : 'n/a',
  record.content,
  record.asset?.png ?? '',
  record.asset?.svg ?? '',
  blockingIssues(record),
  record.verification ?? '',
])

const csv = [COLUMNS, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
await writeFile(outputPath, `${csv}\r\n`, 'utf8')

const counts = registry.counts ?? {}
const unpinned = registry.records.filter((record) => record.kind === 'room' && record.hasPin === false).length
const partial = registry.records.filter((record) => record.status && record.status !== 'verified').length

console.log(`Wrote ${registry.records.length} rows to ${path.relative(root, outputPath)}`)
console.log(`Base URL: ${registry.baseUrl} (${registry.environment ?? 'unknown'})`)
console.log(`Buildings verified: ${counts.buildingsVerified ?? '?'}/${counts.buildings ?? '?'}`)
console.log(`Rooms verified: ${counts.roomsVerified ?? '?'}/${counts.rooms ?? '?'}`)
console.log(`Rooms without a verified pin: ${unpinned}`)
console.log(`Records not fully verified: ${partial}`)
if (isDevelopment) {
  console.log('')
  console.log('BLOCKED: this registry is development-only. Regenerate with:')
  console.log('  npm run qr:build:prod -- --base https://<production-host>')
  console.log('  npm run qr:verify')
  console.log('Do not print these assets until a public HTTPS base URL exists.')
}
