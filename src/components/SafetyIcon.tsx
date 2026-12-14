export type SafetyIconName =
  | 'accessible-entrance'
  | 'ramp'
  | 'lift'
  | 'accessible-wc'
  | 'washroom'
  | 'first-aid'
  | 'emergency-exit'
  | 'fire'
  | 'assembly'
  | 'stairs'
  | 'help'
  | 'refuge'

interface SafetyIconProps {
  name: SafetyIconName
  size?: number
  strokeWidth?: number
  className?: string
  title?: string
}

/**
 * Original, simplified safety pictograms drawn for this project.
 * They follow the same geometry rules as the signage system and are
 * proposed templates, not a certified ISO 7010 set.
 */
export function SafetyIcon({
  name,
  size = 32,
  strokeWidth = 1.9,
  className,
  title,
}: SafetyIconProps) {
  const label = title ?? name.replace(/-/g, ' ')
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <title>{label}</title>
      {name === 'accessible-entrance' && (
        <>
          <path d="M4 27V6a2 2 0 0 1 2-2h9" />
          <path d="M4 12h11" />
          <circle cx="21" cy="9" r="2.2" />
          <path d="M21 12v5h4l3 8" />
          <path d="M25 25a5 5 0 1 1-4.4-7.1" />
        </>
      )}
      {name === 'ramp' && (
        <>
          <path d="M3 26h26" />
          <path d="M3 26 24 11h5" />
          <path d="M24 11v15" />
          <circle cx="11" cy="8" r="2" />
          <path d="M11 10v6h4l3 6" />
          <path d="M18 22a4.2 4.2 0 1 1-3.6-5.9" />
        </>
      )}
      {name === 'lift' && (
        <>
          <rect x="6" y="3" width="20" height="26" rx="2" />
          <path d="M16 3v26" />
          <path d="m11 12 2-3 2 3M11 20l2 3 2-3" />
          <path d="m21 12 2-3 2 3M21 20l2 3 2-3" />
        </>
      )}
      {name === 'accessible-wc' && (
        <>
          <circle cx="19" cy="7" r="2.2" />
          <path d="M19 10v6h4l2 5" />
          <path d="M23 23a5 5 0 1 1-4.6-7.2" />
          <path d="M6 6v6M6 15v6M6 24v3" />
          <path d="M4 8h4M4 21h4" />
        </>
      )}
      {name === 'washroom' && (
        <>
          <circle cx="10" cy="6" r="2.2" />
          <path d="M10 9v8l-2 5M10 17l2 5M7 12h6" />
          <circle cx="23" cy="6" r="2.2" />
          <path d="M21 9h4l1.6 8h-2.2L24 25M23 17l-1.4 8" />
        </>
      )}
      {name === 'first-aid' && (
        <>
          <rect x="4" y="4" width="24" height="24" rx="4" />
          <path d="M16 9v14M9 16h14" />
        </>
      )}
      {name === 'emergency-exit' && (
        <>
          <rect x="3" y="4" width="12" height="24" rx="1.5" />
          <circle cx="21" cy="8" r="2" />
          <path d="M21 11v6l-4 3M21 14l5 2M21 17l4 6" />
          <path d="M27 13h3M28.5 11.5 30 13l-1.5 1.5" />
        </>
      )}
      {name === 'fire' && (
        <>
          <path d="M16 3c1 5-4 6-4 11a4 4 0 0 0 8 0c0-2-1-3-1-3 3 2 6 5 6 9a9 9 0 0 1-18 0c0-5 4-7 5-11 1-2 2-3 4-6Z" />
          <path d="M16 18c1 1.4 2 2.3 2 4a2 2 0 1 1-4 0c0-1.7 1-2.6 2-4Z" />
        </>
      )}
      {name === 'assembly' && (
        <>
          <circle cx="10" cy="8" r="2" />
          <circle cx="22" cy="8" r="2" />
          <circle cx="16" cy="5.5" r="2" />
          <path d="M10 11v6M22 11v6M16 8.5v8" />
          <path d="M10 17l-2 7M10 17l2 7M22 17l-2 7M22 17l2 7M16 16l-3 8M16 16l3 8" />
          <path d="M3 28h26" />
        </>
      )}
      {name === 'stairs' && (
        <>
          <path d="M3 27h6v-5h6v-5h6v-5h6V7" />
          <circle cx="9" cy="8" r="2" />
          <path d="M9 10v6l3 3M9 19l-3 7M12 19l3 7" />
        </>
      )}
      {name === 'help' && (
        <>
          <circle cx="16" cy="16" r="12" />
          <path d="M16 14v8" />
          <circle cx="16" cy="9.5" r="1.2" fill="currentColor" stroke="none" />
        </>
      )}
      {name === 'refuge' && (
        <>
          <path d="M16 3 4 8v8c0 6 5 10 12 13 7-3 12-7 12-13V8L16 3Z" />
          <circle cx="17" cy="12" r="1.8" />
          <path d="M17 14v5h3l2 4" />
          <path d="M20 23a3.6 3.6 0 1 1-3.3-5.1" />
        </>
      )}
    </svg>
  )
}
