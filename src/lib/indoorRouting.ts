export interface IndoorRouteResult {
  floorId: string
  points: Array<[number, number]>
  startId: string
  startLabel: string
  endId: string
  endLabel: string
  stepsCount: number
  indicative: true
}

export type GroundRouteResult = IndoorRouteResult

interface CorridorNode {
  id: string
  x: number
  y: number
}

interface FloorCorridorGraph {
  floorId: string
  defaultOriginId: string
  defaultOriginTitle: string
  defaultOriginSubtitle: string
  nodes: CorridorNode[]
  edges: Array<[string, string]>
  roomToNode: Record<string, { nodeId: string; label: string }>
}

const GROUND_GRAPH: FloorCorridorGraph = {
  floorId: 'ground',
  defaultOriginId: 'main-entrance',
  defaultOriginTitle: 'Main Entrance (You are here)',
  defaultOriginSubtitle: 'Ground floor · Main entrance foyer',
  nodes: [
    { id: 'main-entrance', x: 454, y: 518 },
    { id: 'foyer-mid', x: 424, y: 448 },
    { id: 'foyer-canteen-jct', x: 468, y: 416 },
    { id: 'hall-center', x: 406, y: 364 },
    { id: 'hall-north-mid', x: 392, y: 294 },
    { id: 'hall-north', x: 386, y: 214 },
    { id: 'hall-workshop', x: 378, y: 154 },
    { id: 'door-workshop', x: 366, y: 154 },
    { id: 'door-washrooms', x: 414, y: 222 },
    { id: 'door-lab-005', x: 434, y: 296 },
    { id: 'door-lang-006a', x: 468, y: 344 },
    { id: 'door-kitchen', x: 492, y: 390 },
    { id: 'door-canteen', x: 522, y: 432 },
    { id: 'door-exam-003', x: 372, y: 336 },
    { id: 'door-tutorial-004', x: 398, y: 382 },

    { id: 'south-jct', x: 453, y: 556 },
    { id: 'boys-spur', x: 524, y: 556 },
    { id: 'door-boys', x: 556, y: 548 },
    { id: 'door-generator', x: 576, y: 506 },

    { id: 'corr-600', x: 453, y: 600 },
    { id: 'top-east-1', x: 520, y: 600 },
    { id: 'top-east-2', x: 579, y: 600 },
    { id: 'door-010-top', x: 492, y: 616 },
    { id: 'door-010a-top', x: 534, y: 616 },
    { id: 'door-011-top', x: 579, y: 608 },

    { id: 'corr-636', x: 453, y: 636 },
    { id: 'door-010', x: 474, y: 636 },

    { id: 'corr-664', x: 453, y: 664 },
    { id: 'mid-east-1', x: 534, y: 664 },
    { id: 'mid-east-2', x: 562, y: 664 },
    { id: 'door-013', x: 584, y: 668 },
    { id: 'door-015-north', x: 560, y: 710 },

    { id: 'corr-690', x: 453, y: 690 },
    { id: 'door-012', x: 474, y: 690 },

    { id: 'corr-734', x: 453, y: 734 },
    { id: 'door-014', x: 474, y: 734 },

    { id: 'corr-786', x: 453, y: 786 },
    { id: 'door-016', x: 474, y: 786 },

    { id: 'corr-808', x: 453, y: 808 },
    { id: 'south-east-1', x: 509, y: 808 },
    { id: 'south-east-2', x: 538, y: 808 },
    { id: 'south-east-3', x: 584, y: 808 },
    { id: 'door-017', x: 465, y: 814 },
    { id: 'door-017a', x: 538, y: 814 },
    { id: 'door-018', x: 586, y: 814 },
    { id: 'door-015-south', x: 578, y: 802 },
    { id: 'door-019', x: 509, y: 856 },
  ],
  edges: [
    ['main-entrance', 'foyer-mid'],
    ['main-entrance', 'south-jct'],
    ['main-entrance', 'foyer-canteen-jct'],
    ['foyer-mid', 'foyer-canteen-jct'],
    ['foyer-mid', 'hall-center'],
    ['foyer-mid', 'door-tutorial-004'],
    ['foyer-canteen-jct', 'door-kitchen'],
    ['foyer-canteen-jct', 'door-canteen'],
    ['foyer-canteen-jct', 'hall-center'],
    ['hall-center', 'door-tutorial-004'],
    ['hall-center', 'door-exam-003'],
    ['hall-center', 'door-lang-006a'],
    ['hall-center', 'hall-north-mid'],
    ['hall-north-mid', 'door-exam-003'],
    ['hall-north-mid', 'door-lab-005'],
    ['hall-north-mid', 'door-lang-006a'],
    ['hall-north-mid', 'hall-north'],
    ['hall-north', 'door-washrooms'],
    ['hall-north', 'door-lab-005'],
    ['hall-north', 'hall-workshop'],
    ['hall-workshop', 'door-workshop'],
    ['south-jct', 'boys-spur'],
    ['boys-spur', 'door-boys'],
    ['boys-spur', 'door-generator'],
    ['south-jct', 'corr-600'],
    ['corr-600', 'top-east-1'],
    ['top-east-1', 'top-east-2'],
    ['top-east-1', 'door-010-top'],
    ['top-east-1', 'door-010a-top'],
    ['top-east-2', 'door-011-top'],
    ['corr-600', 'corr-636'],
    ['corr-636', 'door-010'],
    ['corr-636', 'corr-664'],
    ['corr-664', 'mid-east-1'],
    ['mid-east-1', 'mid-east-2'],
    ['mid-east-2', 'door-013'],
    ['mid-east-2', 'door-015-north'],
    ['corr-664', 'corr-690'],
    ['corr-690', 'door-012'],
    ['corr-690', 'corr-734'],
    ['corr-734', 'door-014'],
    ['corr-734', 'corr-786'],
    ['corr-786', 'door-016'],
    ['corr-786', 'corr-808'],
    ['corr-808', 'door-017'],
    ['corr-808', 'south-east-1'],
    ['south-east-1', 'door-019'],
    ['south-east-1', 'south-east-2'],
    ['south-east-2', 'door-017a'],
    ['south-east-2', 'south-east-3'],
    ['south-east-3', 'door-015-south'],
    ['south-east-3', 'door-018'],
  ],
  roomToNode: {
    'main-entrance': { nodeId: 'main-entrance', label: 'Main Entrance' },
    'ground-open-to-sky': { nodeId: 'main-entrance', label: 'Entrance Foyer' },
    'ground-main-corridor': { nodeId: 'corr-690', label: 'Main Corridor' },
    'ground-001': { nodeId: 'door-workshop', label: 'Workshop 001' },
    'ground-toilets': { nodeId: 'door-washrooms', label: 'Washrooms' },
    'ground-003': { nodeId: 'door-exam-003', label: 'Exam Section' },
    'ground-004': { nodeId: 'door-tutorial-004', label: 'Tutorial 004' },
    'ground-005': { nodeId: 'door-lab-005', label: 'Laboratory' },
    'ground-006-a': { nodeId: 'door-lang-006a', label: 'Language Lab' },
    'ground-kitchen': { nodeId: 'door-kitchen', label: 'Kitchen' },
    'ground-006-b': { nodeId: 'door-canteen', label: 'Canteen 006-B' },
    'ground-generator-room': { nodeId: 'door-generator', label: 'Generator' },
    'ground-009-a': { nodeId: 'door-boys', label: 'Boys Room 009-A' },
    'ground-010': { nodeId: 'door-010', label: 'Principal 010' },
    'ground-010-a': { nodeId: 'door-010a-top', label: 'PA 010-A' },
    'ground-011': { nodeId: 'door-011-top', label: 'Admin 011' },
    'ground-012': { nodeId: 'door-012', label: 'Admin 012' },
    'ground-013': { nodeId: 'door-013', label: 'Registrar 013' },
    'ground-014': { nodeId: 'door-014', label: 'Accounts 014' },
    'ground-015': { nodeId: 'door-015-north', label: 'Board Room 015' },
    'ground-016': { nodeId: 'door-016', label: 'Reception 016' },
    'ground-017': { nodeId: 'door-017', label: 'Trustee 017' },
    'ground-017-a': { nodeId: 'door-017a', label: 'Trustee 017-A' },
    'ground-018': { nodeId: 'door-018', label: 'First Aid 018' },
    'ground-019': { nodeId: 'door-019', label: 'Computer Centre 019' },
  },
}

const FIRST_GRAPH: FloorCorridorGraph = {
  floorId: 'first',
  defaultOriginId: 'main-lobby',
  defaultOriginTitle: 'Main Lobby (You are here)',
  defaultOriginSubtitle: 'First floor · Central stair & lobby',
  nodes: [
    { id: 'main-lobby', x: 548, y: 580 },
    { id: 'lobby-west', x: 506, y: 580 },
    { id: 'door-110', x: 492, y: 564 },
    { id: 'lobby-north', x: 548, y: 534 },
    { id: 'door-toilets-mid', x: 560, y: 526 },
    { id: 'mid-neck', x: 556, y: 466 },
    { id: 'slanted-turn', x: 554, y: 438 },
    { id: 'slanted-109', x: 540, y: 416 },
    { id: 'door-109', x: 556, y: 408 },
    { id: 'slanted-108', x: 496, y: 356 },
    { id: 'door-108', x: 512, y: 348 },
    { id: 'slanted-107', x: 450, y: 296 },
    { id: 'door-107', x: 466, y: 288 },
    { id: 'upper-foyer', x: 412, y: 292 },
    { id: 'door-106', x: 410, y: 326 },
    { id: 'midleft-corr', x: 374, y: 318 },
    { id: 'door-105', x: 348, y: 364 },
    { id: 'door-106a', x: 410, y: 264 },
    { id: 'west-103', x: 374, y: 244 },
    { id: 'door-103', x: 358, y: 244 },
    { id: 'west-102', x: 374, y: 158 },
    { id: 'door-102', x: 358, y: 158 },
    { id: 'door-toilets-north', x: 412, y: 184 },
    { id: 'west-101', x: 374, y: 82 },
    { id: 'door-101', x: 358, y: 82 },

    // South Spine CORRIDOR (x = 466)
    { id: 'south-entry', x: 466, y: 586 },
    { id: 'corr-112', x: 466, y: 636 },
    { id: 'door-112', x: 484, y: 636 },
    { id: 'corr-113', x: 466, y: 738 },
    { id: 'door-113', x: 484, y: 738 },
    { id: 'corr-ref', x: 466, y: 832 },
    { id: 'door-ref', x: 484, y: 832 },
    { id: 'ref-center', x: 548, y: 832 },
    { id: 'door-library', x: 548, y: 860 },
  ],
  edges: [
    ['main-lobby', 'lobby-west'],
    ['lobby-west', 'door-110'],
    ['lobby-west', 'south-entry'],
    ['main-lobby', 'lobby-north'],
    ['lobby-north', 'door-toilets-mid'],
    ['lobby-north', 'mid-neck'],
    ['mid-neck', 'slanted-turn'],
    ['slanted-turn', 'slanted-109'],
    ['slanted-109', 'door-109'],
    ['slanted-109', 'slanted-108'],
    ['slanted-108', 'door-108'],
    ['slanted-108', 'slanted-107'],
    ['slanted-107', 'door-107'],
    ['slanted-107', 'upper-foyer'],
    ['upper-foyer', 'door-106'],
    ['upper-foyer', 'midleft-corr'],
    ['midleft-corr', 'door-105'],
    ['upper-foyer', 'door-106a'],
    ['upper-foyer', 'west-103'],
    ['west-103', 'door-103'],
    ['west-103', 'west-102'],
    ['west-102', 'door-102'],
    ['west-102', 'door-toilets-north'],
    ['west-102', 'west-101'],
    ['west-101', 'door-101'],
    ['south-entry', 'corr-112'],
    ['corr-112', 'door-112'],
    ['corr-112', 'corr-113'],
    ['corr-113', 'door-113'],
    ['corr-113', 'corr-ref'],
    ['corr-ref', 'door-ref'],
    ['door-ref', 'ref-center'],
    ['ref-center', 'door-library'],
  ],
  roomToNode: {
    'main-lobby': { nodeId: 'main-lobby', label: 'Main Lobby' },
    'first-101': { nodeId: 'door-101', label: 'Laboratory 101' },
    'first-102': { nodeId: 'door-102', label: 'Laboratory 102' },
    'first-103': { nodeId: 'door-103', label: 'Laboratory 103' },
    'first-105': { nodeId: 'door-105', label: 'Laboratory 105' },
    'first-106': { nodeId: 'door-106', label: 'Seminar Room 106' },
    'first-106-a': { nodeId: 'door-106a', label: 'Faculty 106-A' },
    'first-107': { nodeId: 'door-107', label: 'Laboratory 107' },
    'first-108': { nodeId: 'door-108', label: 'Laboratory 108' },
    'first-109': { nodeId: 'door-109', label: 'Laboratory 109' },
    'first-110': { nodeId: 'door-110', label: 'Faculty 110' },
    'first-110-a': { nodeId: 'door-110', label: 'Faculty Room 110-A' },
    'first-111': { nodeId: 'door-110', label: 'Faculty Room 111' },
    'first-112': { nodeId: 'door-112', label: 'Laboratory 112' },
    'first-113': { nodeId: 'door-113', label: 'Reading Room & Library 113' },
    'first-reference-section': { nodeId: 'door-ref', label: 'Reference Section' },
    'first-toilets': { nodeId: 'door-toilets-mid', label: 'Washrooms' },
  },
}

const GRAPHS: Record<string, FloorCorridorGraph> = {
  ground: GROUND_GRAPH,
  first: FIRST_GRAPH,
}

const ADJACENCIES = new Map<string, Map<string, Array<{ to: string; weight: number }>>>()
const NODE_MAPS = new Map<string, Map<string, CorridorNode>>()

for (const graph of Object.values(GRAPHS)) {
  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]))
  NODE_MAPS.set(graph.floorId, nodeMap)
  const adj = new Map<string, Array<{ to: string; weight: number }>>()
  for (const [aId, bId] of graph.edges) {
    const a = nodeMap.get(aId)
    const b = nodeMap.get(bId)
    if (!a || !b) continue
    const w = Math.hypot(b.x - a.x, b.y - a.y)
    const listA = adj.get(aId) ?? []
    listA.push({ to: bId, weight: w })
    adj.set(aId, listA)
    const listB = adj.get(bId) ?? []
    listB.push({ to: aId, weight: w })
    adj.set(bId, listB)
  }
  ADJACENCIES.set(graph.floorId, adj)
}

export function isIndoorRouteFloorSupported(floorId: string): boolean {
  return floorId in GRAPHS
}

export function getFloorDefaultOrigin(floorId: string): {
  id: string
  title: string
  subtitle: string
} {
  const graph = GRAPHS[floorId]
  if (!graph) {
    return {
      id: 'main-entrance',
      title: 'Main Entrance (You are here)',
      subtitle: 'Floor entrance foyer',
    }
  }
  return {
    id: graph.defaultOriginId,
    title: graph.defaultOriginTitle,
    subtitle: graph.defaultOriginSubtitle,
  }
}

export function isFloorRoomRouteSupported(floorId: string, id: string | null | undefined): boolean {
  if (!id) return false
  const graph = GRAPHS[floorId]
  return Boolean(graph && id in graph.roomToNode)
}

export function computeIndoorFloorRoute(
  floorId: string,
  startRoomOrAnchorId: string,
  endRoomOrAnchorId: string,
): IndoorRouteResult | null {
  const graph = GRAPHS[floorId]
  if (!graph) return null

  const nodeMap = NODE_MAPS.get(floorId)!
  const adj = ADJACENCIES.get(floorId)!
  const startEntry =
    graph.roomToNode[startRoomOrAnchorId] ?? graph.roomToNode[graph.defaultOriginId]
  const endEntry = graph.roomToNode[endRoomOrAnchorId]
  if (!startEntry || !endEntry) return null

  const startNodeId = startEntry.nodeId
  const endNodeId = endEntry.nodeId
  if (startNodeId === endNodeId) {
    const node = nodeMap.get(startNodeId)
    if (!node) return null
    return {
      floorId,
      points: [[node.x, node.y]],
      startId: startRoomOrAnchorId,
      startLabel: startEntry.label,
      endId: endRoomOrAnchorId,
      endLabel: endEntry.label,
      stepsCount: 1,
      indicative: true,
    }
  }

  const dist = new Map<string, number>([[startNodeId, 0]])
  const prev = new Map<string, string>()
  const visited = new Set<string>()
  const queue: Array<{ id: string; d: number }> = [{ id: startNodeId, d: 0 }]

  while (queue.length > 0) {
    queue.sort((a, b) => a.d - b.d)
    const current = queue.shift()!
    if (visited.has(current.id)) continue
    visited.add(current.id)
    if (current.id === endNodeId) break

    for (const edge of adj.get(current.id) ?? []) {
      const nextDist = current.d + edge.weight
      if (nextDist < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, nextDist)
        prev.set(edge.to, current.id)
        queue.push({ id: edge.to, d: nextDist })
      }
    }
  }

  if (!prev.has(endNodeId)) return null

  const pathIds: string[] = []
  let cur: string | undefined = endNodeId
  while (cur) {
    pathIds.unshift(cur)
    if (cur === startNodeId) break
    cur = prev.get(cur)
  }

  const points: Array<[number, number]> = pathIds
    .map((id) => nodeMap.get(id))
    .filter((n): n is CorridorNode => Boolean(n))
    .map((n) => [n.x, n.y])

  return {
    floorId,
    points,
    startId: startRoomOrAnchorId,
    startLabel: startEntry.label,
    endId: endRoomOrAnchorId,
    endLabel: endEntry.label,
    stepsCount: Math.max(1, points.length - 1),
    indicative: true,
  }
}

export function isGroundRouteSupported(id: string | null | undefined): boolean {
  return isFloorRoomRouteSupported('ground', id)
}

export function computeGroundFloorRoute(
  startRoomOrAnchorId: string,
  endRoomOrAnchorId: string,
): IndoorRouteResult | null {
  return computeIndoorFloorRoute('ground', startRoomOrAnchorId, endRoomOrAnchorId)
}
