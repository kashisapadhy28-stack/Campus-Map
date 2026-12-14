export function Legend() {
  return (
    <div className="legend" aria-label="Map legend">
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
          Your location / Main Gate
        </li>
        <li>
          <span className="swatch swatch--building" aria-hidden="true" />
          College buildings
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
          <span className="swatch swatch--road" aria-hidden="true" />
          Road
        </li>
        <li>
          <span className="swatch swatch--path" aria-hidden="true" />
          Footpath
        </li>
        <li>
          <span className="swatch swatch--green" aria-hidden="true" />
          Lawn &amp; trees
        </li>
      </ul>
      <p className="legend__note">Not to scale · stylised trace</p>
      <p className="legend__note legend__note--verify">
        Facilities are building-level only · verify indoors
      </p>
    </div>
  )
}
