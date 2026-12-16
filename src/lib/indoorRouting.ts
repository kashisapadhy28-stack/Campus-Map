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

const SECOND_GRAPH: FloorCorridorGraph = {
  floorId: 'second',
  defaultOriginId: 'main-lobby',
  defaultOriginTitle: 'Main Lobby (You are here)',
  defaultOriginSubtitle: 'Second floor · Central stair & lobby',
  nodes: [
    { id: 'main-lobby', x: 540, y: 582 },
    { id: 'lobby-west', x: 496, y: 582 },
    { id: 'door-210', x: 484, y: 564 },
    { id: 'lobby-north', x: 542, y: 534 },
    { id: 'door-toilets-mid', x: 552, y: 524 },
    { id: 'mid-neck', x: 548, y: 470 },
    { id: 'slanted-turn', x: 546, y: 436 },
    { id: 'slanted-208', x: 530, y: 418 },
    { id: 'door-208', x: 546, y: 414 },
    { id: 'slanted-207', x: 492, y: 358 },
    { id: 'door-207', x: 508, y: 352 },
    { id: 'slanted-206', x: 448, y: 296 },
    { id: 'door-206', x: 466, y: 288 },
    { id: 'upper-foyer', x: 412, y: 276 },
    { id: 'door-204', x: 426, y: 248 },
    { id: 'midleft-corr', x: 382, y: 314 },
    { id: 'door-205', x: 374, y: 348 },
    { id: 'west-203', x: 396, y: 240 },
    { id: 'door-203', x: 380, y: 240 },
    { id: 'west-202', x: 396, y: 152 },
    { id: 'door-202', x: 380, y: 152 },
    { id: 'west-201', x: 404, y: 114 },
    { id: 'door-201', x: 388, y: 104 },

    // South Spine CORRIDOR (x = 455)
    { id: 'south-entry', x: 455, y: 588 },
    { id: 'corr-211', x: 455, y: 638 },
    { id: 'door-211', x: 470, y: 638 },
    { id: 'corr-212', x: 455, y: 689 },
    { id: 'door-212', x: 470, y: 689 },
    { id: 'corr-213', x: 455, y: 739 },
    { id: 'door-213', x: 470, y: 739 },
    { id: 'corr-214', x: 455, y: 789 },
    { id: 'door-214', x: 470, y: 789 },
    { id: 'corr-215', x: 455, y: 836 },
    { id: 'door-215', x: 470, y: 836 },
    { id: 'corr-216', x: 455, y: 882 },
    { id: 'door-216', x: 470, y: 882 },
  ],
  edges: [
    ['main-lobby', 'lobby-west'],
    ['lobby-west', 'door-210'],
    ['lobby-west', 'south-entry'],
    ['main-lobby', 'lobby-north'],
    ['lobby-north', 'door-toilets-mid'],
    ['lobby-north', 'mid-neck'],
    ['mid-neck', 'slanted-turn'],
    ['slanted-turn', 'slanted-208'],
    ['slanted-208', 'door-208'],
    ['slanted-208', 'slanted-207'],
    ['slanted-207', 'door-207'],
    ['slanted-207', 'slanted-206'],
    ['slanted-206', 'door-206'],
    ['slanted-206', 'upper-foyer'],
    ['upper-foyer', 'door-204'],
    ['upper-foyer', 'midleft-corr'],
    ['midleft-corr', 'door-205'],
    ['upper-foyer', 'west-203'],
    ['west-203', 'door-203'],
    ['west-203', 'west-202'],
    ['west-202', 'door-202'],
    ['west-202', 'west-201'],
    ['west-201', 'door-201'],
    ['south-entry', 'corr-211'],
    ['corr-211', 'door-211'],
    ['corr-211', 'corr-212'],
    ['corr-212', 'door-212'],
    ['corr-212', 'corr-213'],
    ['corr-213', 'door-213'],
    ['corr-213', 'corr-214'],
    ['corr-214', 'door-214'],
    ['corr-214', 'corr-215'],
    ['corr-215', 'door-215'],
    ['corr-215', 'corr-216'],
    ['corr-216', 'door-216'],
  ],
  roomToNode: {
    'main-lobby': { nodeId: 'main-lobby', label: 'Main Lobby' },
    'second-201': { nodeId: 'door-201', label: 'Laboratory 201' },
    'second-202': { nodeId: 'door-202', label: 'Classroom 202' },
    'second-203': { nodeId: 'door-203', label: 'Classroom 203' },
    'second-204': { nodeId: 'door-204', label: 'Faculty 206-A' },
    'second-205': { nodeId: 'door-205', label: 'Laboratory 205' },
    'second-206': { nodeId: 'door-206', label: 'Lab Mechanic 206' },
    'second-207': { nodeId: 'door-207', label: 'Laboratory 207' },
    'second-208': { nodeId: 'door-208', label: 'Classroom 208' },
    'second-210': { nodeId: 'door-210', label: 'Faculty 210' },
    'second-211': { nodeId: 'door-211', label: 'Classroom 211' },
    'second-212': { nodeId: 'door-212', label: 'Classroom 212' },
    'second-213': { nodeId: 'door-213', label: 'Classroom 213' },
    'second-214': { nodeId: 'door-214', label: 'Classroom 214' },
    'second-215': { nodeId: 'door-215', label: 'M.Com / Office 215' },
    'second-216': { nodeId: 'door-216', label: 'Seminar Hall 216' },
    'second-toilets': { nodeId: 'door-toilets-mid', label: 'Washrooms' },
  },
}

const THIRD_GRAPH: FloorCorridorGraph = {
  floorId: 'third',
  defaultOriginId: 'main-lobby',
  defaultOriginTitle: 'Main Lobby (You are here)',
  defaultOriginSubtitle: 'Third floor · Central stair & lobby',
  nodes: [
    { id: 'main-lobby', x: 468, y: 569 },
    { id: 'lobby-west', x: 436, y: 569 },
    { id: 'door-309a', x: 426, y: 548 },
    { id: 'lobby-north', x: 484, y: 530 },
    { id: 'door-toilets-mid', x: 498, y: 530 },
    { id: 'mid-neck-entry', x: 488, y: 512 },
    { id: 'mid-neck', x: 482, y: 462 },
    { id: 'door-310', x: 492, y: 474 },
    { id: 'slanted-turn', x: 488, y: 434 },
    { id: 'slanted-308', x: 474, y: 412 },
    { id: 'door-308', x: 490, y: 410 },
    { id: 'slanted-307', x: 440, y: 350 },
    { id: 'door-307', x: 456, y: 346 },
    { id: 'slanted-306', x: 402, y: 286 },
    { id: 'door-306', x: 418, y: 284 },
    { id: 'upper-foyer', x: 368, y: 270 },
    { id: 'door-306a', x: 382, y: 240 },
    { id: 'north-jct', x: 368, y: 178 },
    { id: 'door-toilets-north', x: 392, y: 174 },
    { id: 'midleft-corr', x: 342, y: 310 },
    { id: 'door-305b', x: 314, y: 330 },
    { id: 'door-305', x: 342, y: 356 },
    { id: 'west-303', x: 354, y: 234 },
    { id: 'door-303', x: 338, y: 234 },
    { id: 'west-302', x: 354, y: 147 },
    { id: 'door-302', x: 338, y: 147 },
    { id: 'west-301', x: 354, y: 96 },
    { id: 'door-301', x: 342, y: 102 },

    // South Spine CORRIDOR (x = 398)
    { id: 'south-entry', x: 398, y: 576 },
    { id: 'corr-311', x: 398, y: 627 },
    { id: 'door-311', x: 412, y: 627 },
    { id: 'corr-312', x: 398, y: 680 },
    { id: 'door-312', x: 412, y: 680 },
    { id: 'corr-313', x: 398, y: 732 },
    { id: 'door-313', x: 412, y: 732 },
    { id: 'corr-314', x: 398, y: 784 },
    { id: 'door-314', x: 412, y: 784 },
    { id: 'corr-315', x: 398, y: 834 },
    { id: 'door-315', x: 404, y: 834 },
    { id: 'corr-316', x: 398, y: 880 },
    { id: 'door-316', x: 412, y: 880 },
    { id: 'corr-317', x: 398, y: 920 },
    { id: 'door-317', x: 412, y: 920 },
  ],
  edges: [
    ['main-lobby', 'lobby-west'],
    ['lobby-west', 'door-309a'],
    ['lobby-west', 'south-entry'],
    ['main-lobby', 'lobby-north'],
    ['lobby-north', 'door-toilets-mid'],
    ['lobby-north', 'mid-neck-entry'],
    ['mid-neck-entry', 'mid-neck'],
    ['mid-neck', 'door-310'],
    ['mid-neck', 'slanted-turn'],
    ['slanted-turn', 'slanted-308'],
    ['slanted-308', 'door-308'],
    ['slanted-308', 'slanted-307'],
    ['slanted-307', 'door-307'],
    ['slanted-307', 'slanted-306'],
    ['slanted-306', 'door-306'],
    ['slanted-306', 'upper-foyer'],
    ['upper-foyer', 'door-306a'],
    ['upper-foyer', 'north-jct'],
    ['north-jct', 'door-toilets-north'],
    ['north-jct', 'west-302'],
    ['upper-foyer', 'midleft-corr'],
    ['midleft-corr', 'door-305b'],
    ['midleft-corr', 'door-305'],
    ['upper-foyer', 'west-303'],
    ['west-303', 'door-303'],
    ['west-303', 'west-302'],
    ['west-302', 'door-302'],
    ['west-302', 'west-301'],
    ['west-301', 'door-301'],
    ['south-entry', 'corr-311'],
    ['corr-311', 'door-311'],
    ['corr-311', 'corr-312'],
    ['corr-312', 'door-312'],
    ['corr-312', 'corr-313'],
    ['corr-313', 'door-313'],
    ['corr-313', 'corr-314'],
    ['corr-314', 'door-314'],
    ['corr-314', 'corr-315'],
    ['corr-315', 'door-315'],
    ['corr-315', 'corr-316'],
    ['corr-316', 'door-316'],
    ['corr-316', 'corr-317'],
    ['corr-317', 'door-317'],
  ],
  roomToNode: {
    'main-lobby': { nodeId: 'main-lobby', label: 'Main Lobby' },
    'third-301': { nodeId: 'door-301', label: 'Laboratory 301' },
    'third-302': { nodeId: 'door-302', label: 'Laboratory 302' },
    'third-303': { nodeId: 'door-303', label: 'Laboratory 303' },
    'third-303-a': { nodeId: 'door-306a', label: 'Tutorial 306-A' },
    'third-305': { nodeId: 'door-305', label: 'Laboratory 305' },
    'third-305-a': { nodeId: 'door-305b', label: 'Staff Room 305-B' },
    'third-306': { nodeId: 'door-306', label: 'Laboratory 306' },
    'third-307': { nodeId: 'door-307', label: 'Laboratory 307' },
    'third-308': { nodeId: 'door-308', label: 'Classroom 308' },
    'third-309-a': { nodeId: 'door-309a', label: 'Faculty 309-A' },
    'third-310': { nodeId: 'door-310', label: 'Office 310' },
    'third-311': { nodeId: 'door-311', label: 'Classroom 311' },
    'third-312': { nodeId: 'door-312', label: 'Classroom 312' },
    'third-313': { nodeId: 'door-313', label: 'Classroom 313' },
    'third-314': { nodeId: 'door-314', label: 'Workshop / Lab 314' },
    'third-315': { nodeId: 'door-315', label: 'Girls Room 315' },
    'third-316': { nodeId: 'door-316', label: 'Laboratory 316' },
    'third-317': { nodeId: 'door-317', label: 'Laboratory 317' },
    'third-toilets': { nodeId: 'door-toilets-mid', label: 'Washrooms' },
  },
}

const FOURTH_GRAPH: FloorCorridorGraph = {
  floorId: 'fourth',
  defaultOriginId: 'main-lobby',
  defaultOriginTitle: 'Main Lobby (You are here)',
  defaultOriginSubtitle: 'Fourth floor · Central stair & lobby',
  nodes: [
    { id: 'main-lobby', x: 540, y: 572 },
    { id: 'lobby-west', x: 502, y: 572 },
    { id: 'door-410', x: 492, y: 554 },
    { id: 'lobby-north', x: 542, y: 532 },
    { id: 'door-toilets-mid', x: 558, y: 526 },
    { id: 'mid-neck', x: 548, y: 464 },
    { id: 'slanted-turn', x: 552, y: 434 },
    { id: 'slanted-408', x: 542, y: 412 },
    { id: 'door-408', x: 558, y: 408 },
    { id: 'slanted-407', x: 496, y: 350 },
    { id: 'door-407', x: 514, y: 344 },
    { id: 'slanted-406b', x: 460, y: 298 },
    { id: 'door-406b', x: 478, y: 294 },
    { id: 'slanted-406a', x: 436, y: 266 },
    { id: 'door-406a', x: 454, y: 260 },
    { id: 'upper-foyer', x: 406, y: 256 },
    { id: 'door-409a', x: 418, y: 232 },
    { id: 'north-jct', x: 406, y: 176 },
    { id: 'door-404', x: 430, y: 170 },
    { id: 'midleft-corr', x: 374, y: 304 },
    { id: 'door-403a', x: 336, y: 326 },
    { id: 'door-405', x: 372, y: 348 },
    { id: 'west-402', x: 392, y: 180 },
    { id: 'door-402', x: 374, y: 180 },
    { id: 'west-401', x: 396, y: 86 },
    { id: 'door-401', x: 382, y: 92 },

    // South Spine CORRIDOR (x = 452)
    { id: 'south-entry', x: 452, y: 580 },
    { id: 'corr-411', x: 452, y: 658 },
    { id: 'door-411', x: 468, y: 658 },
    { id: 'corr-413', x: 452, y: 735 },
    { id: 'door-413', x: 468, y: 735 },
    { id: 'corr-414', x: 452, y: 787 },
    { id: 'door-414', x: 468, y: 787 },
    { id: 'corr-415', x: 450, y: 838 },
    { id: 'door-415', x: 460, y: 838 },
    { id: 'south-end', x: 452, y: 863 },
    { id: 'door-416', x: 472, y: 870 },
    { id: 'corr-417', x: 536, y: 863 },
    { id: 'door-417', x: 542, y: 870 },
  ],
  edges: [
    ['main-lobby', 'lobby-west'],
    ['lobby-west', 'door-410'],
    ['lobby-west', 'south-entry'],
    ['main-lobby', 'lobby-north'],
    ['lobby-north', 'door-toilets-mid'],
    ['lobby-north', 'mid-neck'],
    ['mid-neck', 'slanted-turn'],
    ['slanted-turn', 'slanted-408'],
    ['slanted-408', 'door-408'],
    ['slanted-408', 'slanted-407'],
    ['slanted-407', 'door-407'],
    ['slanted-407', 'slanted-406b'],
    ['slanted-406b', 'door-406b'],
    ['slanted-406b', 'slanted-406a'],
    ['slanted-406a', 'door-406a'],
    ['slanted-406a', 'upper-foyer'],
    ['upper-foyer', 'door-409a'],
    ['upper-foyer', 'north-jct'],
    ['north-jct', 'door-404'],
    ['north-jct', 'west-402'],
    ['upper-foyer', 'midleft-corr'],
    ['midleft-corr', 'door-403a'],
    ['midleft-corr', 'door-405'],
    ['upper-foyer', 'west-402'],
    ['west-402', 'door-402'],
    ['west-402', 'west-401'],
    ['west-401', 'door-401'],
    ['south-entry', 'corr-411'],
    ['corr-411', 'door-411'],
    ['corr-411', 'corr-413'],
    ['corr-413', 'door-413'],
    ['corr-413', 'corr-414'],
    ['corr-414', 'door-414'],
    ['corr-414', 'corr-415'],
    ['corr-415', 'door-415'],
    ['corr-415', 'south-end'],
    ['south-end', 'door-416'],
    ['south-end', 'corr-417'],
    ['corr-417', 'door-417'],
  ],
  roomToNode: {
    'main-lobby': { nodeId: 'main-lobby', label: 'Main Lobby' },
    'fourth-401': { nodeId: 'door-401', label: 'Laboratory 401' },
    'fourth-402-403': { nodeId: 'door-402', label: 'Drawing Hall 402 & 403' },
    'fourth-403-a': { nodeId: 'door-403a', label: 'Faculty 405-B' },
    'fourth-404': { nodeId: 'door-404', label: 'HOD / Office 404' },
    'fourth-405': { nodeId: 'door-405', label: 'Workshop / Studio 405' },
    'fourth-406-a': { nodeId: 'door-406a', label: 'Language Lab 406' },
    'fourth-406-b': { nodeId: 'door-406b', label: 'Tutorial 406-B' },
    'fourth-407': { nodeId: 'door-407', label: 'Laboratory 407' },
    'fourth-408': { nodeId: 'door-408', label: 'Classroom 408' },
    'fourth-409-a': { nodeId: 'door-409a', label: 'Faculty 406-A' },
    'fourth-410': { nodeId: 'door-410', label: 'Faculty 410' },
    'fourth-411-412': { nodeId: 'door-411', label: 'Studio / Display 411 & 412' },
    'fourth-413': { nodeId: 'door-413', label: 'Applied Art 413' },
    'fourth-414': { nodeId: 'door-414', label: 'Classroom 414' },
    'fourth-415': { nodeId: 'door-415', label: 'Staff Room 415' },
    'fourth-416': { nodeId: 'door-416', label: 'Workshop / Studio 416' },
    'fourth-417': { nodeId: 'door-417', label: 'Classroom 417' },
    'fourth-toilets': { nodeId: 'door-toilets-mid', label: 'Washrooms' },
  },
}

const FIFTH_GRAPH: FloorCorridorGraph = {
  floorId: 'fifth',
  defaultOriginId: 'main-lobby',
  defaultOriginTitle: 'Main Lobby (You are here)',
  defaultOriginSubtitle: 'Fifth floor · Central stair & lobby',
  nodes: [
    { id: 'main-lobby', x: 522, y: 549 },
    { id: 'lobby-west', x: 478, y: 550 },
    { id: 'door-509', x: 468, y: 534 },
    { id: 'lobby-north', x: 524, y: 506 },
    { id: 'door-toilets-mid', x: 542, y: 504 },
    { id: 'mid-neck', x: 528, y: 454 },
    { id: 'slanted-turn', x: 534, y: 424 },
    { id: 'slanted-508', x: 522, y: 404 },
    { id: 'door-508', x: 538, y: 400 },
    { id: 'slanted-507', x: 484, y: 340 },
    { id: 'door-507', x: 502, y: 336 },
    { id: 'slanted-506', x: 446, y: 282 },
    { id: 'door-506', x: 464, y: 278 },
    { id: 'upper-foyer', x: 400, y: 260 },
    { id: 'door-504', x: 416, y: 234 },
    { id: 'north-jct', x: 400, y: 178 },
    { id: 'door-toilets-north', x: 432, y: 174 },
    { id: 'midleft-corr', x: 368, y: 294 },
    { id: 'door-505', x: 362, y: 314 },
    { id: 'west-503', x: 386, y: 225 },
    { id: 'door-503', x: 372, y: 225 },
    { id: 'west-502', x: 386, y: 142 },
    { id: 'door-502', x: 372, y: 142 },
    { id: 'west-501', x: 388, y: 92 },
    { id: 'door-501', x: 378, y: 98 },

    // South Spine CORRIDOR (x = 433)
    { id: 'south-entry', x: 433, y: 560 },
    { id: 'corr-511', x: 433, y: 619 },
    { id: 'door-511', x: 446, y: 619 },
    { id: 'corr-512', x: 433, y: 671 },
    { id: 'door-512', x: 446, y: 671 },
    { id: 'corr-510', x: 433, y: 723 },
    { id: 'door-510', x: 446, y: 723 },
    { id: 'corr-535', x: 433, y: 775 },
    { id: 'door-535', x: 446, y: 775 },
    { id: 'corr-508a', x: 433, y: 826 },
    { id: 'door-508a', x: 446, y: 826 },
    { id: 'south-end', x: 433, y: 852 },
    { id: 'door-516', x: 448, y: 862 },
    { id: 'corr-515', x: 496, y: 852 },
    { id: 'door-515', x: 516, y: 862 },
  ],
  edges: [
    ['main-lobby', 'lobby-west'],
    ['lobby-west', 'door-509'],
    ['lobby-west', 'south-entry'],
    ['main-lobby', 'lobby-north'],
    ['lobby-north', 'door-toilets-mid'],
    ['lobby-north', 'mid-neck'],
    ['mid-neck', 'slanted-turn'],
    ['slanted-turn', 'slanted-508'],
    ['slanted-508', 'door-508'],
    ['slanted-508', 'slanted-507'],
    ['slanted-507', 'door-507'],
    ['slanted-507', 'slanted-506'],
    ['slanted-506', 'door-506'],
    ['slanted-506', 'upper-foyer'],
    ['upper-foyer', 'door-504'],
    ['upper-foyer', 'north-jct'],
    ['north-jct', 'door-toilets-north'],
    ['north-jct', 'west-502'],
    ['upper-foyer', 'midleft-corr'],
    ['midleft-corr', 'door-505'],
    ['upper-foyer', 'west-503'],
    ['west-503', 'door-503'],
    ['west-503', 'west-502'],
    ['west-502', 'door-502'],
    ['west-502', 'west-501'],
    ['west-501', 'door-501'],
    ['south-entry', 'corr-511'],
    ['corr-511', 'door-511'],
    ['corr-511', 'corr-512'],
    ['corr-512', 'door-512'],
    ['corr-512', 'corr-510'],
    ['corr-510', 'door-510'],
    ['corr-510', 'corr-535'],
    ['corr-535', 'door-535'],
    ['corr-535', 'corr-508a'],
    ['corr-508a', 'door-508a'],
    ['corr-508a', 'south-end'],
    ['south-end', 'door-516'],
    ['south-end', 'corr-515'],
    ['corr-515', 'door-515'],
  ],
  roomToNode: {
    'main-lobby': { nodeId: 'main-lobby', label: 'Main Lobby' },
    'fifth-501': { nodeId: 'door-501', label: 'Workshop / Studio 501' },
    'fifth-502': { nodeId: 'door-502', label: 'Classroom 502' },
    'fifth-503': { nodeId: 'door-503', label: 'Classroom 503' },
    'fifth-504': { nodeId: 'door-504', label: 'Tutorial 506-A' },
    'fifth-505': { nodeId: 'door-505', label: 'Applied Art Studio 505' },
    'fifth-506': { nodeId: 'door-506', label: 'Workshop / Studio 506' },
    'fifth-507': { nodeId: 'door-507', label: 'Classroom 507' },
    'fifth-508': { nodeId: 'door-508', label: 'Applied Art 508' },
    'fifth-508-a': { nodeId: 'door-508a', label: 'Office 515' },
    'fifth-509': { nodeId: 'door-509', label: 'Office 510' },
    'fifth-510': { nodeId: 'door-510', label: 'Classroom 513' },
    'fifth-511': { nodeId: 'door-511', label: 'Classroom 511' },
    'fifth-512': { nodeId: 'door-512', label: 'Classroom 512' },
    'fifth-515': { nodeId: 'door-515', label: 'Applied Art 517' },
    'fifth-516': { nodeId: 'door-516', label: 'Workshop / Studio 516' },
    'fifth-535': { nodeId: 'door-535', label: 'Classroom 514' },
    'fifth-toilets': { nodeId: 'door-toilets-mid', label: 'Washrooms' },
  },
}

const SIXTH_GRAPH: FloorCorridorGraph = {
  floorId: 'sixth',
  defaultOriginId: 'main-lobby',
  defaultOriginTitle: 'Main Lobby (You are here)',
  defaultOriginSubtitle: 'Sixth floor · Central stair & lobby',
  nodes: [
    { id: 'main-lobby', x: 522, y: 551 },
    { id: 'lobby-west', x: 478, y: 551 },
    { id: 'door-611', x: 468, y: 536 },
    { id: 'lobby-north', x: 524, y: 508 },
    { id: 'door-toilets-mid', x: 542, y: 506 },
    { id: 'mid-neck', x: 530, y: 456 },
    { id: 'jct-602a', x: 504, y: 460 },
    { id: 'door-602a', x: 484, y: 472 },
    { id: 'slanted-turn', x: 536, y: 424 },
    { id: 'slanted-609', x: 526, y: 408 },
    { id: 'door-609', x: 542, y: 404 },
    { id: 'slanted-608', x: 500, y: 366 },
    { id: 'door-608', x: 514, y: 362 },
    { id: 'slanted-606', x: 478, y: 330 },
    { id: 'door-606', x: 492, y: 326 },
    { id: 'slanted-607', x: 456, y: 294 },
    { id: 'door-607', x: 470, y: 290 },
    { id: 'slanted-610', x: 434, y: 260 },
    { id: 'door-610', x: 448, y: 256 },
    { id: 'upper-foyer', x: 400, y: 256 },
    { id: 'door-607a', x: 416, y: 236 },
    { id: 'north-jct', x: 400, y: 178 },
    { id: 'door-toilets-north', x: 432, y: 174 },
    { id: 'midleft-corr', x: 368, y: 296 },
    { id: 'door-603-604', x: 362, y: 316 },
    { id: 'west-602', x: 386, y: 188 },
    { id: 'door-602', x: 370, y: 188 },
    { id: 'west-601', x: 392, y: 92 },
    { id: 'door-601', x: 384, y: 102 },

    // South Spine CORRIDOR (x = 433)
    { id: 'south-entry', x: 433, y: 562 },
    { id: 'corr-612', x: 433, y: 621 },
    { id: 'door-612', x: 446, y: 621 },
    { id: 'corr-613', x: 433, y: 673 },
    { id: 'door-613', x: 446, y: 673 },
    { id: 'corr-614', x: 433, y: 777 },
    { id: 'door-614', x: 446, y: 777 },
    { id: 'corr-616', x: 433, y: 829 },
    { id: 'door-616', x: 444, y: 829 },
    { id: 'south-end', x: 433, y: 854 },
    { id: 'door-615', x: 450, y: 862 },
    { id: 'corr-605', x: 498, y: 854 },
    { id: 'door-605', x: 516, y: 862 },
  ],
  edges: [
    ['main-lobby', 'lobby-west'],
    ['lobby-west', 'door-611'],
    ['lobby-west', 'south-entry'],
    ['main-lobby', 'lobby-north'],
    ['lobby-north', 'door-toilets-mid'],
    ['lobby-north', 'mid-neck'],
    ['mid-neck', 'jct-602a'],
    ['jct-602a', 'door-602a'],
    ['mid-neck', 'slanted-turn'],
    ['slanted-turn', 'slanted-609'],
    ['slanted-609', 'door-609'],
    ['slanted-609', 'slanted-608'],
    ['slanted-608', 'door-608'],
    ['slanted-608', 'slanted-606'],
    ['slanted-606', 'door-606'],
    ['slanted-606', 'slanted-607'],
    ['slanted-607', 'door-607'],
    ['slanted-607', 'slanted-610'],
    ['slanted-610', 'door-610'],
    ['slanted-610', 'upper-foyer'],
    ['upper-foyer', 'door-607a'],
    ['upper-foyer', 'north-jct'],
    ['north-jct', 'door-toilets-north'],
    ['north-jct', 'west-602'],
    ['upper-foyer', 'midleft-corr'],
    ['midleft-corr', 'door-603-604'],
    ['upper-foyer', 'west-602'],
    ['west-602', 'door-602'],
    ['west-602', 'west-601'],
    ['west-601', 'door-601'],
    ['south-entry', 'corr-612'],
    ['corr-612', 'door-612'],
    ['corr-612', 'corr-613'],
    ['corr-613', 'door-613'],
    ['corr-613', 'corr-614'],
    ['corr-614', 'door-614'],
    ['corr-614', 'corr-616'],
    ['corr-616', 'door-616'],
    ['corr-616', 'south-end'],
    ['south-end', 'door-615'],
    ['south-end', 'corr-605'],
    ['corr-605', 'door-605'],
  ],
  roomToNode: {
    'main-lobby': { nodeId: 'main-lobby', label: 'Main Lobby' },
    'sixth-601': { nodeId: 'door-601', label: 'Classroom 601' },
    'sixth-602': { nodeId: 'door-602', label: 'Seminar Hall 602 & 603' },
    'sixth-602-a': { nodeId: 'door-602a', label: 'First Aid 610-A' },
    'sixth-603-604': { nodeId: 'door-603-604', label: 'Boys Room 604 & 605' },
    'sixth-605': { nodeId: 'door-605', label: 'Digital Library' },
    'sixth-606': { nodeId: 'door-606', label: 'Computer Lab 607' },
    'sixth-607': { nodeId: 'door-607', label: 'Language Room' },
    'sixth-607-a': { nodeId: 'door-607a', label: 'Tutorial 606-A' },
    'sixth-608': { nodeId: 'door-608', label: 'Staff Lounge 608' },
    'sixth-609': { nodeId: 'door-609', label: 'Classroom 609' },
    'sixth-610': { nodeId: 'door-610', label: 'Tutorial 606' },
    'sixth-611': { nodeId: 'door-611', label: 'IQAC / Exam 611' },
    'sixth-612': { nodeId: 'door-612', label: 'Classroom 612' },
    'sixth-613': { nodeId: 'door-613', label: 'Classroom 613' },
    'sixth-614': { nodeId: 'door-614', label: 'Classroom 614' },
    'sixth-615': { nodeId: 'door-615', label: 'Library 616' },
    'sixth-616': { nodeId: 'door-616', label: 'Principal Cabin 615' },
    'sixth-toilets': { nodeId: 'door-toilets-mid', label: 'Washrooms' },
  },
}

const GRAPHS: Record<string, FloorCorridorGraph> = {
  ground: GROUND_GRAPH,
  first: FIRST_GRAPH,
  second: SECOND_GRAPH,
  third: THIRD_GRAPH,
  fourth: FOURTH_GRAPH,
  fifth: FIFTH_GRAPH,
  sixth: SIXTH_GRAPH,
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
