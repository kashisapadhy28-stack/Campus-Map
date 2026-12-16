export interface GroundRouteResult {
  points: Array<[number, number]>
  startId: string
  startLabel: string
  endId: string
  endLabel: string
  stepsCount: number
  indicative: true
}

interface CorridorNode {
  id: string
  x: number
  y: number
}

const CORRIDOR_NODES: CorridorNode[] = [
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

  // Central foyer -> South wing & utilities
  { id: 'south-jct', x: 453, y: 556 },
  { id: 'boys-spur', x: 524, y: 556 },
  { id: 'door-boys', x: 556, y: 548 },
  { id: 'door-generator', x: 576, y: 506 },

  // South Spine CORRIDOR (x = 453)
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
]

const CORRIDOR_EDGES: Array<[string, string]> = [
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
]

const GROUND_ROOM_TO_NODE: Record<string, { nodeId: string; label: string }> = {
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
}

const NODE_MAP = new Map(CORRIDOR_NODES.map((n) => [n.id, n]))

const ADJACENCY = (() => {
  const map = new Map<string, Array<{ to: string; weight: number }>>()
  for (const [aId, bId] of CORRIDOR_EDGES) {
    const a = NODE_MAP.get(aId)
    const b = NODE_MAP.get(bId)
    if (!a || !b) continue
    const w = Math.hypot(b.x - a.x, b.y - a.y)
    const listA = map.get(aId) ?? []
    listA.push({ to: bId, weight: w })
    map.set(aId, listA)
    const listB = map.get(bId) ?? []
    listB.push({ to: aId, weight: w })
    map.set(bId, listB)
  }
  return map
})()

export function isGroundRouteSupported(roomOrAnchorId: string | null | undefined): boolean {
  if (!roomOrAnchorId) return false
  return roomOrAnchorId in GROUND_ROOM_TO_NODE
}

export function computeGroundFloorRoute(
  startRoomOrAnchorId: string,
  endRoomOrAnchorId: string,
): GroundRouteResult | null {
  const startEntry = GROUND_ROOM_TO_NODE[startRoomOrAnchorId] ?? GROUND_ROOM_TO_NODE['main-entrance']
  const endEntry = GROUND_ROOM_TO_NODE[endRoomOrAnchorId]
  if (!startEntry || !endEntry) return null

  const startNodeId = startEntry.nodeId
  const endNodeId = endEntry.nodeId
  if (startNodeId === endNodeId) {
    const node = NODE_MAP.get(startNodeId)
    if (!node) return null
    return {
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

    for (const edge of ADJACENCY.get(current.id) ?? []) {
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
    .map((id) => NODE_MAP.get(id))
    .filter((n): n is CorridorNode => Boolean(n))
    .map((n) => [n.x, n.y])

  return {
    points,
    startId: startRoomOrAnchorId,
    startLabel: startEntry.label,
    endId: endRoomOrAnchorId,
    endLabel: endEntry.label,
    stepsCount: Math.max(1, points.length - 1),
    indicative: true,
  }
}
