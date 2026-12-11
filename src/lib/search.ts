import type {
  CampusFacility,
  CampusPlace,
  CampusSearchResult,
  Category,
  IndoorData,
} from '../types'

const categoryFallback: Record<string, string> = {
  academic: '#d9822b',
  sports: '#4f8f3f',
  parking: '#5b7fa6',
  gate: '#b06a3b',
}

const kindOrder: Record<CampusSearchResult['kind'], number> = {
  building: 0,
  room: 1,
  facility: 2,
  department: 3,
}

function placeCategoryLabel(place: CampusPlace, categories: Category[]) {
  return categories.find((entry) => entry.id === place.category)?.label ?? place.category
}

const floorWords = ['ground', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth']

/**
 * Reads explicit floor mentions out of an existing facility note, e.g.
 * “shown on the ground floor” or “second and sixth floors”. It only recognises
 * whole words next to the word “floor”; it never guesses a floor from a room.
 */
function floorsFromNote(note: string): string[] {
  const tokens = note.toLowerCase().split(/\s+/).map((token) => token.replace(/[^a-z-]/g, ''))
  const floorTokenIndexes = tokens
    .map((token, index) => (token.startsWith('floor') ? index : -1))
    .filter((index) => index >= 0)
  const found = new Set<string>()
  for (const floorIndex of floorTokenIndexes) {
    for (let offset = 1; offset <= 4; offset += 1) {
      const token = tokens[floorIndex - offset]
      if (!token) break
      if (floorWords.includes(token)) {
        found.add(token)
      }
    }
  }
  return floorWords.filter((word) => found.has(word)).map((word) => word[0].toUpperCase() + word.slice(1))
}

function facilityFloorText(note: string) {
  const floors = floorsFromNote(note)
  if (floors.length === 0) return 'Floor not recorded'
  return `${floors.join(' & ')} floor${floors.length > 1 ? 's' : ''}`
}

export function buildSearchIndex(
  places: CampusPlace[],
  facilities: CampusFacility[],
  indoor: IndoorData | null,
  categories: Category[],
): CampusSearchResult[] {
  const byId = new Map(places.map((place) => [place.id, place]))
  const results: CampusSearchResult[] = []

  for (const place of places) {
    const categoryLabel = placeCategoryLabel(place, categories)
    const color =
      categories.find((entry) => entry.id === place.category)?.color ??
      categoryFallback[place.category] ??
      '#56665c'
    const floorText =
      place.floors.length > 0 ? `G+${Math.max(place.floors.length - 1, 0)} floors` : 'Outdoor location'
    results.push({
      id: `building:${place.id}`,
      kind: 'building',
      title: place.name,
      subtitle: `${place.shortName} · ${categoryLabel} · ${floorText}`,
      badge: place.abbr,
      color,
      buildingId: place.id,
      buildingName: place.name,
      buildingShortName: place.shortName,
      category: place.category,
      confidence: place.confidence,
      searchText: [
        place.name,
        place.shortName,
        place.abbr,
        place.category,
        categoryLabel,
        place.description,
        ...place.departments,
        ...place.facilities,
        ...place.floors,
        ...place.floorSummary.flatMap((entry) => [entry.level, entry.use]),
        ...place.keywords,
      ]
        .join(' ')
        .toLowerCase(),
    })
  }

  for (const facility of facilities) {
    const place = byId.get(facility.buildingId)
    if (!place) continue
    results.push({
      id: `facility:${facility.id}`,
      kind: 'facility',
      title: facility.label,
      subtitle: `${place.shortName} · Facility · ${facilityFloorText(facility.note)}`,
      badge: 'FAC',
      color: '#5b7fa6',
      buildingId: place.id,
      buildingName: place.name,
      buildingShortName: place.shortName,
      category: place.category,
      searchText: `${facility.label} ${facility.note} ${place.shortName} facility`.toLowerCase(),
    })
  }

  for (const place of places) {
    for (const department of place.departments) {
      results.push({
        id: `department:${place.id}:${department}`,
        kind: 'department',
        title: department,
        subtitle: `${place.shortName} · Department · Floor not recorded`,
        badge: 'DEPT',
        color: '#7a5ea8',
        buildingId: place.id,
        buildingName: place.name,
        buildingShortName: place.shortName,
        category: place.category,
        searchText: `${department} ${place.shortName} department`.toLowerCase(),
      })
    }
  }

  if (indoor) {
    for (const floor of indoor.floors) {
      for (const room of floor.rooms) {
        const title = room.number ? `${room.number} · ${room.name}` : room.name
        results.push({
          id: `room:${room.id}`,
          kind: 'room',
          title,
          subtitle: `${indoor.buildingName} · ${floor.label} floor · ${room.categoryLabel}`,
          badge: room.number ?? '·',
          color: room.color,
          buildingId: indoor.buildingId,
          buildingName: indoor.buildingName,
          buildingShortName: 'Main Academic Block',
          floorId: floor.id,
          floorLabel: floor.label,
          roomId: room.id,
          category: room.category,
          confidence: room.confidence,
          searchText: [
            room.number ?? '',
            room.name,
            room.categoryLabel,
            room.area ?? '',
            room.note ?? '',
            floor.label,
            floor.shortLabel,
            indoor.buildingName,
            'Main Academic Block',
            'room',
          ]
            .join(' ')
            .toLowerCase(),
        })
      }
    }
  }

  return results
}

function scoreResult(result: CampusSearchResult, terms: string[]) {
  const title = result.title.toLowerCase()
  const subtitle = result.subtitle.toLowerCase()
  let score = 0
  for (const term of terms) {
    if (title.startsWith(term)) score += 80
    else if (title.includes(term)) score += 45
    if (subtitle.includes(term)) score += 18
    if (result.buildingShortName.toLowerCase().includes(term)) score += 10
  }
  score -= kindOrder[result.kind] * 4
  return score
}

export function searchCampus(
  index: CampusSearchResult[],
  query: string,
  limit = 40,
): CampusSearchResult[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (terms.length === 0) {
    return [...index]
      .sort((a, b) => kindOrder[a.kind] - kindOrder[b.kind] || a.title.localeCompare(b.title))
      .slice(0, limit)
  }

  return index
    .filter((result) => terms.every((term) => result.searchText.includes(term)))
    .map((result) => ({ result, score: scoreResult(result, terms) }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        kindOrder[a.result.kind] - kindOrder[b.result.kind] ||
        a.result.title.localeCompare(b.result.title),
    )
    .slice(0, limit)
    .map((entry) => entry.result)
}

export function findSearchResult(
  index: CampusSearchResult[],
  matcher: (result: CampusSearchResult) => boolean,
) {
  return index.find(matcher) ?? null
}
