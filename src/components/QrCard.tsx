import { useState } from 'react'
import type { QrRecord } from '../types'
import { publicUrl } from '../hooks/useCampusData'
import { Icon } from './Icon'

const statusLabel: Record<QrRecord['status'], string> = {
  verified: 'Verified',
  partial: 'Needs verification',
  indicative: 'Indicative',
  unverified: 'Unverified',
}

const signageHash: Record<QrRecord['kind'], string> = {
  campus: 'visitor-board',
  building: 'building-board',
  floor: 'floor-board',
  room: 'room-plate',
}

interface QrImageProps {
  record: QrRecord
  size?: number
  className?: string
  eager?: boolean
}

export function QrImage({ record, size, className, eager = false }: QrImageProps) {
  return (
    <img
      className={className ? `qr-image ${className}` : 'qr-image'}
      src={publicUrl(record.asset.svg)}
      alt={`QR code for ${record.label}`}
      width={size}
      height={size}
      loading={eager ? 'eager' : 'lazy'}
    />
  )
}

interface QrCardProps {
  record: QrRecord
  context: string
  compact?: boolean
}

export function QrCard({ record, context, compact = false }: QrCardProps) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(record.content)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.prompt('Copy this QR link:', record.content)
    }
  }

  return (
    <div className={`qr-card${compact ? ' qr-card--compact' : ''}`}>
      <a
        className="qr-card__image"
        href={record.content}
        title={record.content}
        aria-label={`Open ${record.label}`}
      >
        <QrImage record={record} />
      </a>
      <div className="qr-card__body">
        <div className="qr-card__meta">
          <span className="qr-card__context">{context}</span>
          <span
            className={`confidence confidence--${
              record.status === 'verified' ? 'verified' : 'partial'
            }`}
          >
            <span className="confidence__dot" aria-hidden="true" />
            {statusLabel[record.status]}
          </span>
        </div>
        <p className="qr-card__instruction">{record.instruction}</p>
        <code className="qr-card__path">{record.path}</code>
        {record.status !== 'verified' && (
          <p className="qr-card__warn">
            <Icon name="warning" size={13} />
            {record.verification}
          </p>
        )}
        <div className="qr-card__actions">
          <a
            className="qr-action"
            href={publicUrl(record.asset.svg)}
            download={`${record.id}.svg`}
            title="Download print-ready SVG"
          >
            <Icon name="download" size={14} />
            SVG
          </a>
          <a
            className="qr-action"
            href={publicUrl(record.asset.png)}
            download={`${record.id}.png`}
            title="Download PNG"
          >
            <Icon name="download" size={14} />
            PNG
          </a>
          <button type="button" className="qr-action" onClick={copy}>
            <Icon name={copied ? 'check' : 'share'} size={14} />
            {copied ? 'Copied' : 'Copy link'}
          </button>
          <a className="qr-action" href={`?page=signage#${signageHash[record.kind]}`}>
            <Icon name="print" size={14} />
            Signage
          </a>
        </div>
        {record.kind === 'room' && !record.hasPin && (
          <p className="qr-card__warn">
            <Icon name="warning" size={13} />
            No verified room pin — the directory record opens without a map marker.
          </p>
        )}
      </div>
    </div>
  )
}
