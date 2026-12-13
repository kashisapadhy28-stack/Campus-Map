export function Legend() {
  return (
    <div className="legend" aria-label="Map legend">
      <p className="legend__title">Legend</p>
      <ul>
        <li>
          <span className="swatch swatch--building" aria-hidden="true" />
          Academic building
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
