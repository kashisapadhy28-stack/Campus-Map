import type { Confidence } from '../types'

const meta: Record<Confidence, { label: string; title: string }> = {
  verified: { label: 'Satellite label', title: 'Name or location confirmed in the supplied satellite screenshot' },
  partial: { label: 'Partial / verify', title: 'Present in imagery, but the name or function is not fully confirmed' },
  indicative: { label: 'Indicative position', title: 'Position is indicative and should be verified on site' },
}

export function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  return (
    <span className={`confidence confidence--${confidence}`} title={meta[confidence].title}>
      <span className="confidence__dot" aria-hidden="true" />
      {meta[confidence].label}
    </span>
  )
}
