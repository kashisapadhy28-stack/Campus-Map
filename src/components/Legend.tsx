export function Legend() {
  return (
    <div className="legend legend--dark" aria-label="Map legend">
      <p className="legend__title">Legend</p>
      <ul>
        <li>
          <span className="swatch swatch--user-pin" aria-hidden="true">
            <svg viewBox="0 0 16 20" width="12" height="14">
              <path
                d="M8 19 C4.5 14 1.5 10.2 1.5 6.8 C1.5 3.3 4.4 0.5 8 0.5 C11.6 0.5 14.5 3.3 14.5 6.8 C14.5 10.2 11.5 14 8 19 Z"
                fill="#ef2323"
              />
              <circle cx="8" cy="6.8" r="2.5" fill="#fff" />
            </svg>
          </span>
          Main Entrance / You
        </li>
        <li>
          <span className="swatch swatch--building" aria-hidden="true" />
          College buildings
        </li>
        <li>
          <span className="swatch swatch--sports-complex" aria-hidden="true" />
          Sports complex
        </li>
        <li>
          <span className="swatch swatch--turf" aria-hidden="true" />
          Sports turf
        </li>
        <li>
          <span className="swatch swatch--parking" aria-hidden="true" />
          Parking
        </li>
        <li>
          <span className="swatch swatch--green" aria-hidden="true" />
          Green areas
        </li>
      </ul>
      <p className="legend__note">Not to scale · interactive trace</p>
    </div>
  )
}
