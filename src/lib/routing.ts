import type {
  CampusSearchResult,
  NavEdge,
  NavNode,
  NavigationData,
  PlannedRoute,
  RouteFailure,
  RouteState,
  RouteStep,
} from '../types'

interface PlanRouteInput {
  navigation: NavigationData
  startPlaceId: string
  startLabel: string
  destination: CampusSearchResult
  includeIndicative: boolean
}

interface Adjacent {
  edge: NavEdge
  to: string
}

const nodeMap = (navigation: NavigationData) =>
  new Map(navigation.nodes.map((node) => [node.id, node]))

function pointList(edge: NavEdge, nodes: Map<string, NavNode>) {
  const from = nodes.get(edge.from)
  const to = nodes.get(edge.to)
  if (!from || !to) return [] as [number, number][]
  if (edge.points && edge.points.length >= 2) return edge.points
  return [
    [from.x, from.y],
    [to.x, to.y],
  ] as [number, number][]
}

function orientedPoints(edge: NavEdge, fromId: string, navigation: NavigationData) {
  const nodes = nodeMap(navigation)
  const points = pointList(edge, nodes)
  return edge.from === fromId ? points : [...points].reverse()
}

function pointsLength(points: [number, number][]) {
  let total = 0
  for (let index = 1; index < points.length; index += 1) {
    const [x1, y1] = points[index - 1]
    const [x2, y2] = points[index]
    total += Math.hypot(x2 - x1, y2 - y1)
  }
  return total
}

function adjacencyFor(navigation: NavigationData, includeIndicative: boolean) {
  const adjacency = new Map<string, Adjacent[]>()
  for (const edge of navigation.edges) {
    if (!includeIndicative && edge.confidence !== 'verified') continue
    for (const [from, to] of [
      [edge.from, edge.to],
      [edge.to, edge.from],
    ]) {
      const list = adjacency.get(from) ?? []
      list.push({ edge, to })
      adjacency.set(from, list)
    }
  }
  return adjacency
}

function shortestRoute(
  navigation: NavigationData,
  startNodeIds: string[],
  endNodeIds: Set<string>,
  includeIndicative: boolean,
) {
  const adjacency = adjacencyFor(navigation, includeIndicative)
  const nodes = nodeMap(navigation)
  const distance = new Map<string, number>()
  const previous = new Map<string, { nodeId: string; edge: NavEdge }>()
  const queue: { id: string; distance: number }[] = []

  for (const id of startNodeIds) {
    if (!nodes.has(id)) continue
    distance.set(id, 0)
    queue.push({ id, distance: 0 })
  }

  let found: string | null = null
  while (queue.length > 0) {
    queue.sort((a, b) => a.distance - b.distance)
    const current = queue.shift()
    if (!current) break
    if ((distance.get(current.id) ?? Infinity) < current.distance) continue
    if (endNodeIds.has(current.id)) {
      found = current.id
      break
    }
    for (const next of adjacency.get(current.id) ?? []) {
      const points = orientedPoints(next.edge, current.id, navigation)
      const weight = pointsLength(points) * (next.edge.confidence === 'indicative' ? 1.6 : 1)
      const candidate = current.distance + weight
      if (candidate < (distance.get(next.to) ?? Infinity)) {
        distance.set(next.to, candidate)
        previous.set(next.to, { nodeId: current.id, edge: next.edge })
        queue.push({ id: next.to, distance: candidate })
      }
    }
  }

  if (!found) return null

  const nodeIds: string[] = [found]
  const edges: NavEdge[] = []
  let cursor = found
  while (previous.has(cursor)) {
    const entry = previous.get(cursor)
    if (!entry) break
    edges.unshift(entry.edge)
    nodeIds.unshift(entry.nodeId)
    cursor = entry.nodeId
  }

  const points: [number, number][] = []
  for (let index = 0; index < edges.length; index += 1) {
    const edgePoints = orientedPoints(edges[index], nodeIds[index], navigation)
    for (const point of edgePoints) {
      const last = points[points.length - 1]
      if (!last || last[0] !== point[0] || last[1] !== point[1]) points.push(point)
    }
  }

  return { nodeIds, edges, points }
}

function compass(edgePoints: [number, number][]) {
  if (edgePoints.length < 2) return 'ahead'
  const [x1, y1] = edgePoints[0]
  const [x2, y2] = edgePoints[edgePoints.length - 1]
  const dx = x2 - x1
  const dy = y2 - y1
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 'east' : 'west'
  return dy >= 0 ? 'south' : 'north'
}

function buildSteps(
  navigation: NavigationData,
  nodeIds: string[],
  edges: NavEdge[],
  startNode: NavNode,
  endNode: NavNode,
  destination: CampusSearchResult,
  sameBuilding: boolean,
): RouteStep[] {
  if (sameBuilding) {
    const steps: RouteStep[] = [
      {
        id: 'step-start',
        kind: 'start',
        text: `You are already at ${destination.buildingShortName}.`,
      },
    ]
    steps.push({
      id: 'step-indoor',
      kind: 'indoor',
      text: destination.roomId
        ? `Indoor route to ${destination.title} is not available yet.`
        : `${destination.title} is inside this building.`,
      detail: destination.roomId
        ? `${destination.floorLabel ?? 'Unknown'} floor. Corridor, door and floor-transition data still needs verification.`
        : 'Indoor routing data has not been recorded, so only the building location is shown.',
    })
    return steps
  }

  const steps: RouteStep[] = [
    {
      id: 'step-start',
      kind: 'start',
      text: `Start at ${startNode.label}.`,
    },
  ]

  edges.forEach((edge, index) => {
    const points = orientedPoints(edge, nodeIds[index], navigation)
    const direction = compass(points)
    steps.push({
      id: `step-edge-${index}-${edge.id}`,
      kind: 'walk',
      text: `Head ${direction} along ${edge.label}.`,
      detail:
        edge.confidence === 'indicative'
          ? edge.note ?? 'Indicative segment — pedestrian use is not verified.'
          : undefined,
    })
  })

  steps.push({
    id: 'step-arrive',
    kind: 'arrive',
    text:
      endNode.kind === 'building-entrance'
        ? `Arrive at the ${endNode.label.toLowerCase()} of ${destination.buildingShortName}.`
        : `Arrive at ${endNode.label}.`,
  })

  if (destination.roomId) {
    steps.push({
      id: 'step-indoor',
      kind: 'indoor',
      text: `Indoor route to ${destination.title} is not available yet.`,
      detail: `${destination.floorLabel ?? 'Unknown'} floor. Corridor, door and floor-transition data still needs verification.`,
    })
  }

  return steps
}

function failureFor(
  navigation: NavigationData,
  input: PlanRouteInput,
  indicativeAlternative: boolean,
): RouteFailure {
  const relevant = navigation.verification
    .filter(
      (item) =>
        item.affects.includes(input.startPlaceId) ||
        item.affects.includes(input.destination.buildingId) ||
        item.id === 'indoor-corridor-graph',
    )
    .slice(0, 3)
  const missing =
    relevant.length > 0
      ? relevant.map((item) => item.label)
      : ['Verified walkable link between the selected start and destination']

  return {
    reason: `No continuous walkable connection is recorded from ${input.startLabel} to ${input.destination.title}.`,
    detail:
      'The approved outdoor map does not draw a verified path for this journey. The planner will not route through a building, across grass, or along an unmapped shortcut.',
    indicativeAlternative,
    missing,
  }
}

function buildRoute(
  navigation: NavigationData,
  input: PlanRouteInput,
  result: NonNullable<ReturnType<typeof shortestRoute>>,
): PlannedRoute {
  const nodes = nodeMap(navigation)
  const startNode = nodes.get(result.nodeIds[0])
  const endNode = nodes.get(result.nodeIds[result.nodeIds.length - 1])
  if (!startNode || !endNode) {
    throw new Error('Route nodes are missing from navigation data')
  }
  const indicativeEdges = result.edges.filter((edge) => edge.confidence === 'indicative')
  const sameBuilding = input.startPlaceId === input.destination.buildingId
  return {
    key: `${input.startPlaceId}->${input.destination.id}:${result.edges
      .map((edge) => edge.id)
      .join('|')}:${input.includeIndicative ? 'all' : 'verified'}`,
    nodeIds: result.nodeIds,
    points: result.points,
    edges: result.edges,
    startNode,
    endNode,
    verified: indicativeEdges.length === 0,
    indicativeEdges,
    sameBuilding,
    steps: buildSteps(
      navigation,
      result.nodeIds,
      result.edges,
      startNode,
      endNode,
      input.destination,
      sameBuilding,
    ),
  }
}

export function planRoute(input: PlanRouteInput): RouteState {
  const startNodeIds = input.navigation.placeNodes[input.startPlaceId] ?? []
  const endNodeIds = new Set(input.navigation.placeNodes[input.destination.buildingId] ?? [])

  if (startNodeIds.length === 0) {
    return {
      ok: false,
      failure: {
        reason: 'No routing node is recorded for this starting point.',
        detail: 'Add a verified walkable connection for this place before planning a route to it.',
        indicativeAlternative: false,
        missing: ['A verified entrance or walkway node for the starting point'],
      },
    }
  }

  if (endNodeIds.size === 0) {
    return {
      ok: false,
      failure: {
        reason: 'No routing node is recorded for this destination.',
        detail: 'Add a verified entrance or walkway node for this place before planning a route.',
        indicativeAlternative: false,
        missing: ['A verified entrance or walkway node for the destination'],
      },
    }
  }

  if (
    input.startPlaceId === input.destination.buildingId &&
    input.destination.kind === 'building'
  ) {
    return {
      ok: false,
      failure: {
        reason: 'The starting point and destination are the same place.',
        detail: 'Choose a different destination, or open the building panel to explore its floors.',
        indicativeAlternative: false,
        missing: [],
      },
    }
  }

  const verified = shortestRoute(input.navigation, startNodeIds, endNodeIds, false)
  if (verified) return { ok: true, route: buildRoute(input.navigation, input, verified) }

  if (input.includeIndicative) {
    const anyRoute = shortestRoute(input.navigation, startNodeIds, endNodeIds, true)
    if (anyRoute) return { ok: true, route: buildRoute(input.navigation, input, anyRoute) }
    return { ok: false, failure: failureFor(input.navigation, input, false) }
  }

  const alternative = shortestRoute(input.navigation, startNodeIds, endNodeIds, true)
  return { ok: false, failure: failureFor(input.navigation, input, Boolean(alternative)) }
}
