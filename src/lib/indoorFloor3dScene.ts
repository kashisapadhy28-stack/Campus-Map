import * as THREE from 'three'
import type { IconName } from '../components/Icon'
import type { GroundRouteResult } from './indoorRouting'

export interface FloorRoomAnchor {
  id: string
  roomId: string
  title: string
  cx: number
  cy: number
  height: number
  priority: number
  tint: string
  badgeBg: string
  icon: IconName
  poly: Array<[number, number]>
}

export interface FloorStairSpec {
  cx: number
  cy: number
  width: number
  depth: number
  steps: number
  maxH: number
  rotationY: number
}

export interface Floor3DConfig {
  floorId: string
  boardW: number
  boardH: number
  centerX: number
  centerZ: number
  defaultTarget: [number, number]
  defaultOffset: [number, number, number]
  userPin: {
    x: number
    y: number
    label: string
  }
  footprintPoly: Array<[number, number]>
  apronPoly: Array<[number, number]>
  walls: Array<[number, number, number, number, number]>
  stairs: FloorStairSpec[]
  rooms: FloorRoomAnchor[]
}

export function floorImgToWorld(
  x: number,
  y: number,
  config: Pick<Floor3DConfig, 'centerX' | 'centerZ'>,
  yHeight = 0,
): THREE.Vector3 {
  return new THREE.Vector3(x - config.centerX, yHeight, y - config.centerZ)
}

const GROUND_CONFIG: Floor3DConfig = {
  floorId: 'ground',
  boardW: 934,
  boardH: 1024,
  centerX: 468,
  centerZ: 492,
  defaultTarget: [454, 518],
  defaultOffset: [-125, 225, 240],
  userPin: {
    x: 454,
    y: 518,
    label: 'You are here · Main Entrance',
  },
  footprintPoly: [
    [270, 28],
    [396, 28],
    [400, 72],
    [448, 72],
    [460, 142],
    [515, 210],
    [658, 426],
    [654, 494],
    [608, 520],
    [612, 952],
    [422, 952],
    [422, 560],
    [352, 468],
    [276, 336],
    [270, 276],
  ],
  apronPoly: [
    [350, 444],
    [394, 418],
    [454, 514],
    [412, 540],
  ],
  walls: [
    [428, 558, 428, 855, 16],
    [356, 444, 386, 492, 14],
    [438, 554, 496, 526, 15],
    [504, 466, 548, 442, 16],
    [548, 442, 574, 488, 16],
    [526, 508, 574, 488, 16],
    [504, 466, 526, 508, 16],
    [370, 82, 434, 82, 16],
    [434, 82, 444, 140, 16],
    [276, 276, 366, 276, 16],
    [276, 276, 286, 336, 16],
    [532, 566, 598, 566, 15],
  ],
  stairs: [
    { cx: 380, cy: 482, width: 54, depth: 24, steps: 6, maxH: 4.5, rotationY: Math.atan2(414 - 368, 510 - 446) },
    { cx: 408, cy: 110, width: 34, depth: 44, steps: 7, maxH: 13, rotationY: -0.5 },
    { cx: 306, cy: 304, width: 34, depth: 30, steps: 6, maxH: 11, rotationY: 0.25 },
    { cx: 562, cy: 586, width: 36, depth: 32, steps: 6, maxH: 11, rotationY: 0 },
    { cx: 452, cy: 788, width: 28, depth: 34, steps: 6, maxH: 11, rotationY: 0 },
  ],
  rooms: [
    {
      id: 'ground-001',
      roomId: 'ground-001',
      title: 'Workshop 001',
      cx: 321,
      cy: 154,
      height: 34,
      priority: 10,
      tint: '#d8c8df',
      badgeBg: '#6d28d9',
      icon: 'building',
      poly: [
        [276, 34],
        [366, 34],
        [366, 274],
        [276, 274],
      ],
    },
    {
      id: 'ground-toilets',
      roomId: 'ground-toilets',
      title: 'Washrooms',
      cx: 452,
      cy: 204,
      height: 22,
      priority: 6,
      tint: '#9fd9c7',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [416, 174],
        [456, 148],
        [506, 216],
        [442, 254],
        [408, 210],
      ],
    },
    {
      id: 'ground-003',
      roomId: 'ground-003',
      title: 'Exam Section',
      cx: 334,
      cy: 350,
      height: 24,
      priority: 8,
      tint: '#ede2a8',
      badgeBg: '#b45309',
      icon: 'pen',
      poly: [
        [286, 338],
        [352, 306],
        [382, 364],
        [318, 394],
      ],
    },
    {
      id: 'ground-004',
      roomId: 'ground-004',
      title: 'Tutorial 004',
      cx: 372,
      cy: 405,
      height: 22,
      priority: 7,
      tint: '#b2d0de',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [326, 396],
        [386, 367],
        [414, 409],
        [354, 439],
      ],
    },
    {
      id: 'ground-005',
      roomId: 'ground-005',
      title: 'Laboratory',
      cx: 486,
      cy: 278,
      height: 28,
      priority: 9,
      tint: '#f2a1c1',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [418, 269],
        [516, 225],
        [554, 285],
        [456, 333],
      ],
    },
    {
      id: 'ground-006-a',
      roomId: 'ground-006-a',
      title: 'Language Lab',
      cx: 522,
      cy: 328,
      height: 24,
      priority: 7,
      tint: '#f2a1c1',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [458, 334],
        [556, 286],
        [578, 322],
        [482, 371],
      ],
    },
    {
      id: 'ground-kitchen',
      roomId: 'ground-kitchen',
      title: 'Kitchen',
      cx: 548,
      cy: 368,
      height: 22,
      priority: 6,
      tint: '#f2cca0',
      badgeBg: '#ea580c',
      icon: 'food',
      poly: [
        [484, 373],
        [582, 324],
        [606, 362],
        [508, 412],
      ],
    },
    {
      id: 'ground-006-b',
      roomId: 'ground-006-b',
      title: 'Canteen 006-B',
      cx: 580,
      cy: 422,
      height: 28,
      priority: 9,
      tint: '#f2cca0',
      badgeBg: '#ea580c',
      icon: 'food',
      poly: [
        [508, 412],
        [606, 362],
        [652, 428],
        [552, 477],
      ],
    },
    {
      id: 'ground-generator-room',
      roomId: 'ground-generator-room',
      title: 'Generator',
      cx: 616,
      cy: 480,
      height: 18,
      priority: 5,
      tint: '#d3d9e0',
      badgeBg: '#475569',
      icon: 'pin',
      poly: [
        [580, 470],
        [630, 452],
        [648, 488],
        [600, 508],
      ],
    },
    {
      id: 'ground-009-a',
      roomId: 'ground-009-a',
      title: 'Boys Room 009-A',
      cx: 580,
      cy: 544,
      height: 20,
      priority: 6,
      tint: '#9fd9c7',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [557, 529],
        [601, 515],
        [601, 566],
        [559, 566],
      ],
    },
    {
      id: 'ground-010',
      roomId: 'ground-010',
      title: 'Principal 010',
      cx: 492,
      cy: 636,
      height: 22,
      priority: 8,
      tint: '#ebb0a3',
      badgeBg: '#6d28d9',
      icon: 'admin',
      poly: [
        [476, 618],
        [512, 618],
        [512, 658],
        [476, 658],
      ],
    },
    {
      id: 'ground-010-a',
      roomId: 'ground-010-a',
      title: 'PA 010-A',
      cx: 534,
      cy: 636,
      height: 22,
      priority: 5,
      tint: '#ede3aa',
      badgeBg: '#d97706',
      icon: 'admin',
      poly: [
        [514, 618],
        [550, 618],
        [550, 658],
        [514, 658],
      ],
    },
    {
      id: 'ground-011',
      roomId: 'ground-011',
      title: 'Admin 011',
      cx: 582,
      cy: 633,
      height: 22,
      priority: 6,
      tint: '#ede3aa',
      badgeBg: '#d97706',
      icon: 'admin',
      poly: [
        [552, 608],
        [606, 608],
        [606, 658],
        [552, 658],
      ],
    },
    {
      id: 'ground-012',
      roomId: 'ground-012',
      title: 'Admin 012',
      cx: 512,
      cy: 690,
      height: 22,
      priority: 6,
      tint: '#ede3aa',
      badgeBg: '#d97706',
      icon: 'admin',
      poly: [
        [476, 670],
        [550, 670],
        [550, 709],
        [476, 709],
      ],
    },
    {
      id: 'ground-013',
      roomId: 'ground-013',
      title: 'Registrar 013',
      cx: 586,
      cy: 690,
      height: 22,
      priority: 6,
      tint: '#ede3aa',
      badgeBg: '#d97706',
      icon: 'admin',
      poly: [
        [562, 670],
        [606, 670],
        [606, 709],
        [562, 709],
      ],
    },
    {
      id: 'ground-014',
      roomId: 'ground-014',
      title: 'Accounts 014',
      cx: 508,
      cy: 734,
      height: 22,
      priority: 8,
      tint: '#ede3aa',
      badgeBg: '#d97706',
      icon: 'admin',
      poly: [
        [476, 711],
        [544, 711],
        [544, 757],
        [476, 757],
      ],
    },
    {
      id: 'ground-015',
      roomId: 'ground-015',
      title: 'Board Room 015',
      cx: 580,
      cy: 756,
      height: 24,
      priority: 7,
      tint: '#ebb0a3',
      badgeBg: '#b91c1c',
      icon: 'users',
      poly: [
        [547, 711],
        [606, 711],
        [606, 802],
        [547, 802],
      ],
    },
    {
      id: 'ground-016',
      roomId: 'ground-016',
      title: 'Reception 016',
      cx: 508,
      cy: 786,
      height: 22,
      priority: 6,
      tint: '#b2d0de',
      badgeBg: '#2563eb',
      icon: 'info',
      poly: [
        [476, 759],
        [544, 759],
        [544, 812],
        [476, 812],
      ],
    },
    {
      id: 'ground-017',
      roomId: 'ground-017',
      title: 'Trustee 017',
      cx: 465,
      cy: 833,
      height: 22,
      priority: 6,
      tint: '#ebb0a3',
      badgeBg: '#6d28d9',
      icon: 'admin',
      poly: [
        [429, 813],
        [508, 813],
        [508, 854],
        [429, 854],
      ],
    },
    {
      id: 'ground-017-a',
      roomId: 'ground-017-a',
      title: 'Trustee 017-A',
      cx: 536,
      cy: 833,
      height: 22,
      priority: 5,
      tint: '#ebb0a3',
      badgeBg: '#6d28d9',
      icon: 'admin',
      poly: [
        [511, 813],
        [560, 813],
        [560, 854],
        [511, 854],
      ],
    },
    {
      id: 'ground-018',
      roomId: 'ground-018',
      title: 'First Aid 018',
      cx: 590,
      cy: 833,
      height: 22,
      priority: 9,
      tint: '#9fd9c7',
      badgeBg: '#dc2626',
      icon: 'first-aid',
      poly: [
        [562, 813],
        [606, 813],
        [606, 854],
        [562, 854],
      ],
    },
    {
      id: 'ground-019',
      roomId: 'ground-019',
      title: 'Computer Centre 019',
      cx: 518,
      cy: 902,
      height: 32,
      priority: 10,
      tint: '#f2a1c1',
      badgeBg: '#0f766e',
      icon: 'monitor',
      poly: [
        [429, 856],
        [606, 856],
        [606, 944],
        [429, 944],
      ],
    },
    {
      id: 'ground-open-to-sky',
      roomId: 'ground-open-to-sky',
      title: 'Entrance Foyer',
      cx: 430,
      cy: 482,
      height: 1.5,
      priority: 1,
      tint: '#e2e8f0',
      badgeBg: '#475569',
      icon: 'pin',
      poly: [
        [364, 458],
        [430, 418],
        [492, 504],
        [428, 546],
      ],
    },
    {
      id: 'ground-main-corridor',
      roomId: 'ground-main-corridor',
      title: 'Corridor',
      cx: 448,
      cy: 686,
      height: 1.5,
      priority: 4,
      tint: '#e2e8f0',
      badgeBg: '#475569',
      icon: 'pin',
      poly: [
        [432, 580],
        [474, 580],
        [474, 792],
        [432, 792],
      ],
    },
  ],
}

const FIRST_CONFIG: Floor3DConfig = {
  floorId: 'first',
  boardW: 933,
  boardH: 1024,
  centerX: 460,
  centerZ: 500,
  defaultTarget: [548, 580],
  defaultOffset: [-125, 225, 240],
  userPin: {
    x: 548,
    y: 580,
    label: 'You are here · Main Lobby',
  },
  footprintPoly: [
    [258, 34],
    [364, 34],
    [364, 70],
    [452, 65],
    [468, 138],
    [520, 206],
    [652, 398],
    [608, 434],
    [612, 558],
    [620, 608],
    [620, 946],
    [438, 946],
    [438, 845],
    [448, 845],
    [448, 574],
    [434, 574],
    [436, 514],
    [492, 472],
    [412, 412],
    [354, 456],
    [272, 346],
    [268, 284],
  ],
  apronPoly: [
    [484, 560],
    [608, 556],
    [612, 608],
    [484, 608],
  ],
  walls: [
    [364, 72, 444, 72, 16],
    [444, 72, 454, 138, 16],
    [276, 288, 356, 288, 16],
    [276, 288, 306, 346, 16],
    [474, 436, 534, 512, 14],
    [500, 496, 540, 470, 14],
    [474, 504, 516, 480, 15],
    [516, 480, 544, 518, 15],
    [450, 608, 450, 848, 16],
    [443, 848, 443, 940, 16],
    [443, 940, 488, 940, 16],
  ],
  stairs: [
    { cx: 406, cy: 102, width: 34, depth: 44, steps: 7, maxH: 13, rotationY: -0.52 },
    { cx: 318, cy: 316, width: 34, depth: 34, steps: 6, maxH: 11, rotationY: 0.45 },
    { cx: 580, cy: 584, width: 38, depth: 32, steps: 6, maxH: 11, rotationY: 0 },
    { cx: 466, cy: 894, width: 30, depth: 44, steps: 7, maxH: 12, rotationY: 0 },
  ],
  rooms: [
    {
      id: 'first-101',
      roomId: 'first-101',
      title: 'Laboratory 101',
      cx: 311,
      cy: 78,
      height: 26,
      priority: 9,
      tint: '#f3c5d8',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [262, 44],
        [358, 40],
        [356, 112],
        [268, 116],
      ],
    },
    {
      id: 'first-102',
      roomId: 'first-102',
      title: 'Laboratory 102',
      cx: 314,
      cy: 158,
      height: 26,
      priority: 8,
      tint: '#f3c5d8',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [268, 116],
        [356, 112],
        [356, 202],
        [272, 202],
      ],
    },
    {
      id: 'first-103',
      roomId: 'first-103',
      title: 'Laboratory 103',
      cx: 318,
      cy: 244,
      height: 26,
      priority: 8,
      tint: '#f3c5d8',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [272, 202],
        [356, 202],
        [358, 288],
        [278, 288],
      ],
    },
    {
      id: 'first-toilets-north',
      roomId: 'first-toilets',
      title: 'Washrooms',
      cx: 452,
      cy: 180,
      height: 20,
      priority: 6,
      tint: '#b5e2d0',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [414, 160],
        [444, 140],
        [494, 204],
        [440, 214],
        [410, 188],
      ],
    },
    {
      id: 'first-106-a',
      roomId: 'first-106-a',
      title: 'Faculty 106-A',
      cx: 432,
      cy: 233,
      height: 22,
      priority: 6,
      tint: '#f5b2ab',
      badgeBg: '#6d28d9',
      icon: 'users',
      poly: [
        [400, 228],
        [448, 196],
        [472, 230],
        [412, 268],
      ],
    },
    {
      id: 'first-107',
      roomId: 'first-107',
      title: 'Laboratory 107',
      cx: 487,
      cy: 263,
      height: 26,
      priority: 8,
      tint: '#f3c5d8',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [434, 256],
        [500, 210],
        [544, 268],
        [472, 318],
      ],
    },
    {
      id: 'first-108',
      roomId: 'first-108',
      title: 'Laboratory 108',
      cx: 536,
      cy: 328,
      height: 26,
      priority: 8,
      tint: '#f3c5d8',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [478, 324],
        [548, 272],
        [594, 332],
        [520, 380],
      ],
    },
    {
      id: 'first-109',
      roomId: 'first-109',
      title: 'Laboratory 109',
      cx: 586,
      cy: 392,
      height: 26,
      priority: 8,
      tint: '#f3c5d8',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [534, 384],
        [600, 338],
        [644, 398],
        [572, 446],
      ],
    },
    {
      id: 'first-105',
      roomId: 'first-105',
      title: 'Laboratory 105',
      cx: 364,
      cy: 397,
      height: 26,
      priority: 8,
      tint: '#f3c5d8',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [310, 382],
        [362, 340],
        [418, 412],
        [358, 448],
      ],
    },
    {
      id: 'first-106',
      roomId: 'first-106',
      title: 'Seminar Room 106',
      cx: 423,
      cy: 354,
      height: 26,
      priority: 9,
      tint: '#bfd2eb',
      badgeBg: '#2563eb',
      icon: 'building',
      poly: [
        [374, 334],
        [432, 314],
        [474, 372],
        [420, 402],
      ],
    },
    {
      id: 'first-toilets-mid',
      roomId: 'first-toilets',
      title: 'Washrooms',
      cx: 574,
      cy: 510,
      height: 20,
      priority: 6,
      tint: '#b5e2d0',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [544, 480],
        [574, 460],
        [606, 548],
        [560, 558],
      ],
    },
    {
      id: 'first-110',
      roomId: 'first-110',
      title: 'Faculty 110',
      cx: 469,
      cy: 542,
      height: 24,
      priority: 8,
      tint: '#f5b2ab',
      badgeBg: '#6d28d9',
      icon: 'users',
      poly: [
        [442, 524],
        [472, 506],
        [516, 558],
        [440, 572],
      ],
    },
    {
      id: 'first-112',
      roomId: 'first-112',
      title: 'Laboratory 112',
      cx: 546,
      cy: 636,
      height: 26,
      priority: 9,
      tint: '#f3c5d8',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [482, 612],
        [610, 610],
        [610, 662],
        [484, 662],
      ],
    },
    {
      id: 'first-113',
      roomId: 'first-113',
      title: 'Reading Room 113',
      cx: 547,
      cy: 738,
      height: 30,
      priority: 10,
      tint: '#ace4ef',
      badgeBg: '#1d4ed8',
      icon: 'book',
      poly: [
        [482, 670],
        [610, 668],
        [612, 808],
        [484, 808],
      ],
    },
    {
      id: 'first-reference-section',
      roomId: 'first-reference-section',
      title: 'Reference Section',
      cx: 548,
      cy: 832,
      height: 28,
      priority: 8,
      tint: '#ace4ef',
      badgeBg: '#1d4ed8',
      icon: 'book',
      poly: [
        [484, 812],
        [612, 812],
        [612, 852],
        [484, 852],
      ],
    },
    {
      id: 'first-library-hall',
      roomId: 'first-113',
      title: 'Library',
      cx: 549,
      cy: 896,
      height: 32,
      priority: 10,
      tint: '#ace4ef',
      badgeBg: '#1d4ed8',
      icon: 'book',
      poly: [
        [484, 854],
        [612, 854],
        [614, 938],
        [486, 938],
      ],
    },
  ],
}

const SECOND_CONFIG: Floor3DConfig = {
  floorId: 'second',
  boardW: 936,
  boardH: 1024,
  centerX: 468,
  centerZ: 500,
  defaultTarget: [547, 578],
  defaultOffset: [-125, 225, 240],
  userPin: {
    x: 547,
    y: 578,
    label: 'You are here · Main Lobby',
  },
  footprintPoly: [
    [294, 32],
    [404, 32],
    [404, 68],
    [468, 64],
    [474, 128],
    [526, 200],
    [650, 424],
    [594, 464],
    [598, 560],
    [600, 948],
    [422, 948],
    [422, 852],
    [432, 852],
    [432, 574],
    [418, 572],
    [420, 520],
    [484, 476],
    [420, 412],
    [364, 448],
    [296, 344],
    [294, 282],
  ],
  apronPoly: [
    [472, 560],
    [594, 558],
    [594, 610],
    [472, 610],
  ],
  walls: [
    [398, 68, 466, 68, 16],
    [466, 68, 472, 130, 16],
    [298, 282, 374, 282, 16],
    [298, 282, 320, 344, 16],
    [480, 434, 536, 514, 14],
    [500, 496, 540, 470, 14],
    [468, 504, 510, 480, 15],
    [510, 480, 536, 518, 15],
    [440, 610, 440, 848, 16],
    [426, 852, 426, 942, 16],
    [426, 942, 470, 942, 16],
  ],
  stairs: [
    { cx: 432, cy: 96, width: 32, depth: 42, steps: 7, maxH: 13, rotationY: -0.52 },
    { cx: 332, cy: 312, width: 34, depth: 34, steps: 6, maxH: 11, rotationY: 0.45 },
    { cx: 564, cy: 582, width: 36, depth: 30, steps: 6, maxH: 11, rotationY: 0 },
    { cx: 448, cy: 898, width: 28, depth: 44, steps: 7, maxH: 12, rotationY: 0 },
  ],
  rooms: [
    {
      id: 'second-201',
      roomId: 'second-201',
      title: 'Laboratory 201',
      cx: 349,
      cy: 72,
      height: 26,
      priority: 9,
      tint: '#f5bfd6',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [300, 40],
        [398, 38],
        [398, 106],
        [300, 106],
      ],
    },
    {
      id: 'second-202',
      roomId: 'second-202',
      title: 'Classroom 202',
      cx: 339,
      cy: 151,
      height: 24,
      priority: 8,
      tint: '#c0dee9',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [300, 108],
        [378, 108],
        [378, 194],
        [300, 194],
      ],
    },
    {
      id: 'second-203',
      roomId: 'second-203',
      title: 'Classroom 203',
      cx: 339,
      cy: 239,
      height: 24,
      priority: 8,
      tint: '#c0dee9',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [300, 196],
        [378, 196],
        [378, 282],
        [300, 282],
      ],
    },
    {
      id: 'second-204',
      roomId: 'second-204',
      title: 'Faculty 206-A',
      cx: 466,
      cy: 226,
      height: 22,
      priority: 6,
      tint: '#f6b4aa',
      badgeBg: '#6d28d9',
      icon: 'users',
      poly: [
        [418, 228],
        [494, 188],
        [514, 222],
        [440, 264],
      ],
    },
    {
      id: 'second-206',
      roomId: 'second-206',
      title: 'Lab Mechanic 206',
      cx: 504,
      cy: 277,
      height: 26,
      priority: 8,
      tint: '#f5bfd6',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [450, 266],
        [518, 228],
        [556, 290],
        [488, 328],
      ],
    },
    {
      id: 'second-207',
      roomId: 'second-207',
      title: 'Laboratory 207',
      cx: 547,
      cy: 346,
      height: 26,
      priority: 8,
      tint: '#f5bfd6',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [494, 332],
        [564, 298],
        [600, 358],
        [530, 396],
      ],
    },
    {
      id: 'second-205',
      roomId: 'second-205',
      title: 'Laboratory 205',
      cx: 373,
      cy: 392,
      height: 26,
      priority: 8,
      tint: '#f5bfd6',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [324, 368],
        [378, 336],
        [426, 414],
        [364, 442],
      ],
    },
    {
      id: 'second-208',
      roomId: 'second-208',
      title: 'Classroom 208',
      cx: 589,
      cy: 415,
      height: 24,
      priority: 8,
      tint: '#c0dee9',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [536, 402],
        [606, 366],
        [644, 428],
        [564, 458],
      ],
    },
    {
      id: 'second-toilets',
      roomId: 'second-toilets',
      title: 'Washrooms',
      cx: 572,
      cy: 520,
      height: 20,
      priority: 6,
      tint: '#b2e4d6',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [546, 488],
        [574, 474],
        [596, 508],
        [594, 572],
        [554, 572],
      ],
    },
    {
      id: 'second-210',
      roomId: 'second-210',
      title: 'Faculty 210',
      cx: 461,
      cy: 545,
      height: 24,
      priority: 8,
      tint: '#f6b4aa',
      badgeBg: '#6d28d9',
      icon: 'users',
      poly: [
        [424, 528],
        [470, 508],
        [506, 566],
        [430, 570],
      ],
    },
    {
      id: 'second-211',
      roomId: 'second-211',
      title: 'Classroom 211',
      cx: 532,
      cy: 638,
      height: 24,
      priority: 9,
      tint: '#c0dee9',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [470, 614],
        [592, 614],
        [592, 662],
        [470, 662],
      ],
    },
    {
      id: 'second-212',
      roomId: 'second-212',
      title: 'Classroom 212',
      cx: 531,
      cy: 689,
      height: 24,
      priority: 8,
      tint: '#c0dee9',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [470, 666],
        [592, 666],
        [592, 712],
        [470, 712],
      ],
    },
    {
      id: 'second-213',
      roomId: 'second-213',
      title: 'Classroom 213',
      cx: 532,
      cy: 739,
      height: 24,
      priority: 8,
      tint: '#c0dee9',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [470, 716],
        [592, 716],
        [592, 762],
        [470, 762],
      ],
    },
    {
      id: 'second-214',
      roomId: 'second-214',
      title: 'Classroom 214',
      cx: 532,
      cy: 789,
      height: 24,
      priority: 8,
      tint: '#c0dee9',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [470, 766],
        [592, 766],
        [592, 812],
        [470, 812],
      ],
    },
    {
      id: 'second-215',
      roomId: 'second-215',
      title: 'M.Com / Office 215',
      cx: 531,
      cy: 836,
      height: 24,
      priority: 7,
      tint: '#e6e1a5',
      badgeBg: '#d97706',
      icon: 'admin',
      poly: [
        [470, 816],
        [592, 816],
        [592, 856],
        [470, 856],
      ],
    },
    {
      id: 'second-216',
      roomId: 'second-216',
      title: 'Seminar Hall 216',
      cx: 531,
      cy: 901,
      height: 30,
      priority: 10,
      tint: '#c2c9e6',
      badgeBg: '#6d28d9',
      icon: 'building',
      poly: [
        [470, 860],
        [592, 860],
        [592, 942],
        [470, 942],
      ],
    },
  ],
}

const THIRD_CONFIG: Floor3DConfig = {
  floorId: 'third',
  boardW: 933,
  boardH: 1024,
  centerX: 420,
  centerZ: 500,
  defaultTarget: [468, 569],
  defaultOffset: [-125, 225, 240],
  userPin: {
    x: 468,
    y: 569,
    label: 'You are here · Main Lobby',
  },
  footprintPoly: [
    [252, 28],
    [360, 28],
    [360, 66],
    [422, 62],
    [432, 132],
    [474, 190],
    [590, 418],
    [536, 456],
    [544, 556],
    [546, 950],
    [372, 950],
    [372, 856],
    [382, 856],
    [382, 564],
    [364, 564],
    [364, 514],
    [426, 470],
    [378, 412],
    [318, 444],
    [258, 344],
    [254, 276],
  ],
  apronPoly: [
    [408, 550],
    [538, 548],
    [538, 600],
    [408, 600],
  ],
  walls: [
    [356, 70, 418, 70, 16],
    [418, 70, 426, 130, 16],
    [256, 276, 336, 276, 16],
    [256, 276, 274, 338, 16],
    [426, 426, 480, 504, 14],
    [442, 486, 484, 460, 14],
    [412, 494, 454, 470, 15],
    [454, 470, 480, 508, 15],
    [384, 602, 384, 854, 16],
    [372, 854, 372, 944, 16],
    [372, 944, 412, 944, 16],
  ],
  stairs: [
    { cx: 392, cy: 96, width: 32, depth: 42, steps: 7, maxH: 13, rotationY: -0.52 },
    { cx: 294, cy: 300, width: 34, depth: 32, steps: 6, maxH: 11, rotationY: 0.45 },
    { cx: 522, cy: 572, width: 36, depth: 28, steps: 6, maxH: 11, rotationY: 0 },
    { cx: 394, cy: 900, width: 28, depth: 42, steps: 7, maxH: 12, rotationY: 0 },
  ],
  rooms: [
    {
      id: 'third-301',
      roomId: 'third-301',
      title: 'Laboratory 301',
      cx: 304,
      cy: 68,
      height: 26,
      priority: 9,
      tint: '#f6cad7',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [256, 34],
        [354, 34],
        [354, 102],
        [256, 102],
      ],
    },
    {
      id: 'third-302',
      roomId: 'third-302',
      title: 'Laboratory 302',
      cx: 297,
      cy: 147,
      height: 26,
      priority: 8,
      tint: '#f6cad7',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [256, 104],
        [338, 104],
        [338, 190],
        [256, 190],
      ],
    },
    {
      id: 'third-303',
      roomId: 'third-303',
      title: 'Laboratory 303',
      cx: 297,
      cy: 234,
      height: 26,
      priority: 8,
      tint: '#f6cad7',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [256, 192],
        [338, 192],
        [338, 276],
        [256, 276],
      ],
    },
    {
      id: 'third-toilets-north',
      roomId: 'third-toilets',
      title: 'Washrooms',
      cx: 412,
      cy: 167,
      height: 20,
      priority: 6,
      tint: '#c1e3d8',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [382, 158],
        [422, 138],
        [442, 174],
        [402, 196],
      ],
    },
    {
      id: 'third-303-a',
      roomId: 'third-303-a',
      title: 'Tutorial 306-A',
      cx: 415,
      cy: 225,
      height: 24,
      priority: 7,
      tint: '#c6dfeb',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [370, 228],
        [444, 188],
        [464, 222],
        [386, 264],
      ],
    },
    {
      id: 'third-306',
      roomId: 'third-306',
      title: 'Laboratory 306',
      cx: 452,
      cy: 275,
      height: 26,
      priority: 8,
      tint: '#f6cad7',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [404, 262],
        [468, 228],
        [502, 288],
        [434, 322],
      ],
    },
    {
      id: 'third-307',
      roomId: 'third-307',
      title: 'Laboratory 307',
      cx: 491,
      cy: 341,
      height: 26,
      priority: 8,
      tint: '#f6cad7',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [442, 328],
        [508, 294],
        [542, 352],
        [474, 390],
      ],
    },
    {
      id: 'third-308',
      roomId: 'third-308',
      title: 'Classroom 308',
      cx: 530,
      cy: 406,
      height: 24,
      priority: 8,
      tint: '#c6dfeb',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [480, 394],
        [546, 358],
        [582, 420],
        [512, 454],
      ],
    },
    {
      id: 'third-305-a',
      roomId: 'third-305-a',
      title: 'Staff Room 305-B',
      cx: 294,
      cy: 340,
      height: 22,
      priority: 6,
      tint: '#f2bcb1',
      badgeBg: '#6d28d9',
      icon: 'users',
      poly: [
        [264, 340],
        [312, 316],
        [324, 342],
        [274, 364],
      ],
    },
    {
      id: 'third-305',
      roomId: 'third-305',
      title: 'Laboratory 305',
      cx: 330,
      cy: 388,
      height: 26,
      priority: 8,
      tint: '#f6cad7',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [282, 370],
        [336, 338],
        [378, 406],
        [320, 438],
      ],
    },
    {
      id: 'third-310',
      roomId: 'third-310',
      title: 'Office 310',
      cx: 507,
      cy: 490,
      height: 22,
      priority: 7,
      tint: '#ede3ae',
      badgeBg: '#d97706',
      icon: 'admin',
      poly: [
        [484, 482],
        [512, 466],
        [530, 500],
        [498, 514],
      ],
    },
    {
      id: 'third-toilets-mid',
      roomId: 'third-toilets',
      title: 'Washrooms',
      cx: 516,
      cy: 530,
      height: 20,
      priority: 6,
      tint: '#c1e3d8',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [494, 522],
        [534, 504],
        [538, 554],
        [494, 554],
      ],
    },
    {
      id: 'third-309-a',
      roomId: 'third-309-a',
      title: 'Faculty 309-A',
      cx: 401,
      cy: 531,
      height: 24,
      priority: 8,
      tint: '#f2bcb1',
      badgeBg: '#6d28d9',
      icon: 'users',
      poly: [
        [366, 518],
        [410, 494],
        [440, 554],
        [374, 558],
      ],
    },
    {
      id: 'third-311',
      roomId: 'third-311',
      title: 'Classroom 311',
      cx: 474,
      cy: 627,
      height: 24,
      priority: 9,
      tint: '#c6dfeb',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [410, 602],
        [538, 602],
        [538, 652],
        [410, 652],
      ],
    },
    {
      id: 'third-312',
      roomId: 'third-312',
      title: 'Classroom 312',
      cx: 474,
      cy: 680,
      height: 24,
      priority: 8,
      tint: '#c6dfeb',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [410, 656],
        [538, 656],
        [538, 704],
        [410, 704],
      ],
    },
    {
      id: 'third-313',
      roomId: 'third-313',
      title: 'Classroom 313',
      cx: 474,
      cy: 732,
      height: 24,
      priority: 8,
      tint: '#c6dfeb',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [410, 708],
        [538, 708],
        [538, 756],
        [410, 756],
      ],
    },
    {
      id: 'third-314',
      roomId: 'third-314',
      title: 'Workshop / Lab 314',
      cx: 474,
      cy: 784,
      height: 26,
      priority: 8,
      tint: '#f6cad7',
      badgeBg: '#b45309',
      icon: 'building',
      poly: [
        [410, 760],
        [538, 760],
        [538, 808],
        [410, 808],
      ],
    },
    {
      id: 'third-315',
      roomId: 'third-315',
      title: 'Girls Room 315',
      cx: 458,
      cy: 834,
      height: 24,
      priority: 7,
      tint: '#d1d4f2',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [400, 814],
        [516, 814],
        [516, 854],
        [400, 854],
      ],
    },
    {
      id: 'third-toilets-south',
      roomId: 'third-toilets',
      title: 'Washrooms',
      cx: 530,
      cy: 834,
      height: 20,
      priority: 5,
      tint: '#c1e3d8',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [520, 814],
        [540, 814],
        [540, 854],
        [520, 854],
      ],
    },
    {
      id: 'third-316',
      roomId: 'third-316',
      title: 'Laboratory 316',
      cx: 475,
      cy: 880,
      height: 26,
      priority: 8,
      tint: '#f6cad7',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [412, 860],
        [538, 860],
        [538, 900],
        [412, 900],
      ],
    },
    {
      id: 'third-317',
      roomId: 'third-317',
      title: 'Laboratory 317',
      cx: 475,
      cy: 924,
      height: 28,
      priority: 9,
      tint: '#f6cad7',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [412, 904],
        [538, 904],
        [538, 944],
        [412, 944],
      ],
    },
  ],
}

const FOURTH_CONFIG: Floor3DConfig = {
  floorId: 'fourth',
  boardW: 939,
  boardH: 1024,
  centerX: 468,
  centerZ: 500,
  defaultTarget: [540, 572],
  defaultOffset: [-125, 225, 240],
  userPin: {
    x: 540,
    y: 572,
    label: 'You are here · Main Lobby',
  },
  footprintPoly: [
    [276, 20],
    [398, 20],
    [398, 56],
    [464, 52],
    [474, 122],
    [526, 192],
    [658, 422],
    [606, 458],
    [614, 558],
    [608, 956],
    [430, 956],
    [430, 862],
    [374, 862],
    [374, 804],
    [436, 804],
    [436, 568],
    [414, 568],
    [414, 514],
    [484, 470],
    [418, 404],
    [354, 440],
    [280, 336],
    [276, 266],
  ],
  apronPoly: [
    [472, 552],
    [606, 550],
    [606, 602],
    [472, 602],
  ],
  walls: [
    [392, 58, 462, 58, 16],
    [462, 58, 472, 120, 16],
    [282, 266, 366, 266, 16],
    [282, 266, 294, 330, 16],
    [478, 426, 538, 504, 14],
    [496, 486, 540, 460, 14],
    [468, 496, 512, 470, 15],
    [512, 470, 540, 508, 15],
    [440, 604, 440, 804, 16],
    [376, 808, 438, 808, 16],
    [376, 808, 376, 858, 16],
    [376, 858, 434, 858, 16],
  ],
  stairs: [
    { cx: 428, cy: 86, width: 32, depth: 42, steps: 7, maxH: 13, rotationY: -0.52 },
    { cx: 314, cy: 290, width: 34, depth: 32, steps: 6, maxH: 11, rotationY: 0.45 },
    { cx: 576, cy: 572, width: 36, depth: 30, steps: 6, maxH: 11, rotationY: 0 },
    { cx: 408, cy: 834, width: 34, depth: 32, steps: 6, maxH: 11, rotationY: Math.PI / 2 },
  ],
  rooms: [
    {
      id: 'fourth-401',
      roomId: 'fourth-401',
      title: 'Laboratory 401',
      cx: 337,
      cy: 60,
      height: 26,
      priority: 9,
      tint: '#f8b2c4',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [282, 26],
        [392, 26],
        [392, 94],
        [282, 94],
      ],
    },
    {
      id: 'fourth-402-403',
      roomId: 'fourth-402-403',
      title: 'Drawing Hall 402 & 403',
      cx: 327,
      cy: 180,
      height: 30,
      priority: 10,
      tint: '#c0dee9',
      badgeBg: '#b45309',
      icon: 'building',
      poly: [
        [282, 96],
        [372, 96],
        [372, 264],
        [282, 264],
      ],
    },
    {
      id: 'fourth-404',
      roomId: 'fourth-404',
      title: 'HOD / Office 404',
      cx: 456,
      cy: 165,
      height: 22,
      priority: 6,
      tint: '#f6b1c3',
      badgeBg: '#d97706',
      icon: 'admin',
      poly: [
        [426, 154],
        [468, 136],
        [486, 174],
        [442, 194],
      ],
    },
    {
      id: 'fourth-409-a',
      roomId: 'fourth-409-a',
      title: 'Faculty 406-A',
      cx: 461,
      cy: 216,
      height: 22,
      priority: 7,
      tint: '#f6b6aa',
      badgeBg: '#6d28d9',
      icon: 'users',
      poly: [
        [412, 222],
        [494, 178],
        [512, 210],
        [420, 244],
      ],
    },
    {
      id: 'fourth-406-a',
      roomId: 'fourth-406-a',
      title: 'Language Lab 406',
      cx: 491,
      cy: 248,
      height: 24,
      priority: 7,
      tint: '#f8b2c4',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [448, 252],
        [520, 214],
        [538, 242],
        [462, 282],
      ],
    },
    {
      id: 'fourth-406-b',
      roomId: 'fourth-406-b',
      title: 'Tutorial 406-B',
      cx: 515,
      cy: 282,
      height: 24,
      priority: 7,
      tint: '#c0dce7',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [478, 282],
        [540, 250],
        [558, 280],
        [486, 312],
      ],
    },
    {
      id: 'fourth-407',
      roomId: 'fourth-407',
      title: 'Laboratory 407',
      cx: 550,
      cy: 335,
      height: 26,
      priority: 8,
      tint: '#f8b2c4',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [496, 320],
        [564, 284],
        [606, 350],
        [534, 384],
      ],
    },
    {
      id: 'fourth-408',
      roomId: 'fourth-408',
      title: 'Classroom 408',
      cx: 596,
      cy: 405,
      height: 24,
      priority: 8,
      tint: '#c0dee8',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [542, 390],
        [614, 358],
        [652, 420],
        [580, 454],
      ],
    },
    {
      id: 'fourth-403-a',
      roomId: 'fourth-403-a',
      title: 'Faculty 405-B',
      cx: 323,
      cy: 335,
      height: 22,
      priority: 6,
      tint: '#f4b7ab',
      badgeBg: '#6d28d9',
      icon: 'users',
      poly: [
        [292, 332],
        [344, 310],
        [358, 336],
        [308, 360],
      ],
    },
    {
      id: 'fourth-405',
      roomId: 'fourth-405',
      title: 'Workshop / Studio 405',
      cx: 369,
      cy: 383,
      height: 28,
      priority: 8,
      tint: '#f8b2c4',
      badgeBg: '#b45309',
      icon: 'building',
      poly: [
        [316, 366],
        [382, 334],
        [424, 398],
        [354, 430],
      ],
    },
    {
      id: 'fourth-toilets',
      roomId: 'fourth-toilets',
      title: 'Washrooms',
      cx: 580,
      cy: 518,
      height: 20,
      priority: 6,
      tint: '#b6e2d7',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [552, 482],
        [582, 468],
        [608, 512],
        [604, 564],
        [560, 564],
      ],
    },
    {
      id: 'fourth-410',
      roomId: 'fourth-410',
      title: 'Faculty 410',
      cx: 463,
      cy: 537,
      height: 24,
      priority: 8,
      tint: '#f6b6aa',
      badgeBg: '#6d28d9',
      icon: 'users',
      poly: [
        [420, 522],
        [472, 496],
        [512, 564],
        [428, 562],
      ],
    },
    {
      id: 'fourth-411-412',
      roomId: 'fourth-411-412',
      title: 'Studio / Display 411 & 412',
      cx: 534,
      cy: 658,
      height: 30,
      priority: 10,
      tint: '#ead5e6',
      badgeBg: '#b45309',
      icon: 'building',
      poly: [
        [468, 610],
        [600, 610],
        [600, 706],
        [468, 706],
      ],
    },
    {
      id: 'fourth-413',
      roomId: 'fourth-413',
      title: 'Applied Art 413',
      cx: 534,
      cy: 735,
      height: 24,
      priority: 8,
      tint: '#c0dee8',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [468, 712],
        [600, 712],
        [600, 758],
        [468, 758],
      ],
    },
    {
      id: 'fourth-414',
      roomId: 'fourth-414',
      title: 'Classroom 414',
      cx: 534,
      cy: 787,
      height: 24,
      priority: 8,
      tint: '#c0dee8',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [468, 764],
        [600, 764],
        [600, 810],
        [468, 810],
      ],
    },
    {
      id: 'fourth-415',
      roomId: 'fourth-415',
      title: 'Staff Room 415',
      cx: 522,
      cy: 838,
      height: 24,
      priority: 8,
      tint: '#f6b6aa',
      badgeBg: '#6d28d9',
      icon: 'users',
      poly: [
        [460, 816],
        [584, 816],
        [584, 860],
        [460, 860],
      ],
    },
    {
      id: 'fourth-416',
      roomId: 'fourth-416',
      title: 'Workshop / Studio 416',
      cx: 477,
      cy: 908,
      height: 28,
      priority: 9,
      tint: '#f8b2c4',
      badgeBg: '#b45309',
      icon: 'building',
      poly: [
        [436, 866],
        [518, 866],
        [518, 950],
        [436, 950],
      ],
    },
    {
      id: 'fourth-417',
      roomId: 'fourth-417',
      title: 'Classroom 417',
      cx: 562,
      cy: 908,
      height: 26,
      priority: 9,
      tint: '#c0dee8',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [524, 866],
        [600, 866],
        [600, 950],
        [524, 950],
      ],
    },
  ],
}

const FIFTH_CONFIG: Floor3DConfig = {
  floorId: 'fifth',
  boardW: 933,
  boardH: 1024,
  centerX: 460,
  centerZ: 500,
  defaultTarget: [522, 549],
  defaultOffset: [-125, 225, 240],
  userPin: {
    x: 522,
    y: 549,
    label: 'You are here · Main Lobby',
  },
  footprintPoly: [
    [292, 28],
    [396, 28],
    [396, 66],
    [454, 62],
    [464, 134],
    [512, 198],
    [632, 416],
    [582, 452],
    [588, 550],
    [584, 744],
    [628, 744],
    [628, 804],
    [584, 804],
    [584, 950],
    [408, 950],
    [408, 852],
    [418, 852],
    [418, 558],
    [398, 558],
    [398, 506],
    [468, 462],
    [414, 398],
    [352, 434],
    [294, 328],
    [292, 264],
  ],
  apronPoly: [
    [454, 534],
    [584, 532],
    [584, 586],
    [454, 586],
  ],
  walls: [
    [392, 66, 452, 66, 16],
    [452, 66, 462, 126, 16],
    [294, 264, 368, 264, 16],
    [294, 264, 308, 326, 16],
    [462, 418, 520, 496, 14],
    [480, 476, 524, 450, 14],
    [452, 486, 496, 460, 15],
    [496, 460, 522, 498, 15],
    [420, 594, 420, 848, 16],
    [582, 746, 626, 746, 16],
    [626, 746, 626, 800, 16],
    [582, 800, 626, 800, 16],
  ],
  stairs: [
    { cx: 424, cy: 92, width: 32, depth: 42, steps: 7, maxH: 13, rotationY: -0.52 },
    { cx: 324, cy: 286, width: 34, depth: 32, steps: 6, maxH: 11, rotationY: 0.45 },
    { cx: 554, cy: 554, width: 36, depth: 30, steps: 6, maxH: 11, rotationY: 0 },
    { cx: 604, cy: 772, width: 34, depth: 32, steps: 6, maxH: 11, rotationY: Math.PI / 2 },
  ],
  rooms: [
    {
      id: 'fifth-501',
      roomId: 'fifth-501',
      title: 'Workshop / Studio 501',
      cx: 344,
      cy: 67,
      height: 28,
      priority: 9,
      tint: '#f8aebc',
      badgeBg: '#b45309',
      icon: 'building',
      poly: [
        [296, 34],
        [392, 34],
        [392, 100],
        [296, 100],
      ],
    },
    {
      id: 'fifth-502',
      roomId: 'fifth-502',
      title: 'Classroom 502',
      cx: 333,
      cy: 142,
      height: 24,
      priority: 8,
      tint: '#c3dfeb',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [296, 102],
        [370, 102],
        [370, 182],
        [296, 182],
      ],
    },
    {
      id: 'fifth-503',
      roomId: 'fifth-503',
      title: 'Classroom 503',
      cx: 333,
      cy: 225,
      height: 24,
      priority: 8,
      tint: '#c3dfeb',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [296, 186],
        [370, 186],
        [370, 264],
        [296, 264],
      ],
    },
    {
      id: 'fifth-toilets-north',
      roomId: 'fifth-toilets',
      title: 'Washrooms',
      cx: 454,
      cy: 168,
      height: 20,
      priority: 6,
      tint: '#bbe5d9',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [428, 160],
        [462, 144],
        [480, 176],
        [436, 192],
      ],
    },
    {
      id: 'fifth-504',
      roomId: 'fifth-504',
      title: 'Tutorial 506-A',
      cx: 456,
      cy: 217,
      height: 24,
      priority: 7,
      tint: '#c3ddec',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [408, 222],
        [484, 180],
        [504, 212],
        [422, 252],
      ],
    },
    {
      id: 'fifth-506',
      roomId: 'fifth-506',
      title: 'Workshop / Studio 506',
      cx: 491,
      cy: 266,
      height: 26,
      priority: 8,
      tint: '#f8aebc',
      badgeBg: '#b45309',
      icon: 'building',
      poly: [
        [440, 254],
        [508, 218],
        [544, 278],
        [474, 314],
      ],
    },
    {
      id: 'fifth-507',
      roomId: 'fifth-507',
      title: 'Classroom 507',
      cx: 532,
      cy: 331,
      height: 24,
      priority: 8,
      tint: '#c3dfeb',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [478, 320],
        [548, 282],
        [586, 342],
        [512, 376],
      ],
    },
    {
      id: 'fifth-508',
      roomId: 'fifth-508',
      title: 'Applied Art 508',
      cx: 572,
      cy: 398,
      height: 24,
      priority: 8,
      tint: '#c3dfeb',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [520, 386],
        [590, 348],
        [626, 410],
        [548, 440],
      ],
    },
    {
      id: 'fifth-505',
      roomId: 'fifth-505',
      title: 'Applied Art Studio 505',
      cx: 357,
      cy: 360,
      height: 28,
      priority: 9,
      tint: '#f8aebc',
      badgeBg: '#b45309',
      icon: 'building',
      poly: [
        [304, 328],
        [366, 296],
        [412, 396],
        [356, 426],
      ],
    },
    {
      id: 'fifth-toilets-mid',
      roomId: 'fifth-toilets',
      title: 'Washrooms',
      cx: 560,
      cy: 502,
      height: 20,
      priority: 6,
      tint: '#bbe5d9',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [530, 470],
        [558, 458],
        [584, 504],
        [580, 540],
        [544, 540],
      ],
    },
    {
      id: 'fifth-509',
      roomId: 'fifth-509',
      title: 'Office 510',
      cx: 442,
      cy: 524,
      height: 24,
      priority: 8,
      tint: '#ebe6ad',
      badgeBg: '#d97706',
      icon: 'admin',
      poly: [
        [404, 512],
        [452, 486],
        [480, 550],
        [410, 550],
      ],
    },
    {
      id: 'fifth-511',
      roomId: 'fifth-511',
      title: 'Classroom 511',
      cx: 511,
      cy: 619,
      height: 24,
      priority: 9,
      tint: '#c3dfeb',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [446, 596],
        [576, 596],
        [576, 642],
        [446, 642],
      ],
    },
    {
      id: 'fifth-512',
      roomId: 'fifth-512',
      title: 'Classroom 512',
      cx: 511,
      cy: 671,
      height: 24,
      priority: 8,
      tint: '#c3dfeb',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [446, 648],
        [576, 648],
        [576, 694],
        [446, 694],
      ],
    },
    {
      id: 'fifth-510',
      roomId: 'fifth-510',
      title: 'Classroom 513',
      cx: 511,
      cy: 723,
      height: 24,
      priority: 8,
      tint: '#c3dfeb',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [446, 700],
        [576, 700],
        [576, 746],
        [446, 746],
      ],
    },
    {
      id: 'fifth-535',
      roomId: 'fifth-535',
      title: 'Classroom 514',
      cx: 511,
      cy: 775,
      height: 24,
      priority: 8,
      tint: '#c3dfeb',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [446, 752],
        [576, 752],
        [576, 798],
        [446, 798],
      ],
    },
    {
      id: 'fifth-508-a',
      roomId: 'fifth-508-a',
      title: 'Office 515',
      cx: 511,
      cy: 826,
      height: 24,
      priority: 8,
      tint: '#ebe6ad',
      badgeBg: '#d97706',
      icon: 'admin',
      poly: [
        [446, 804],
        [576, 804],
        [576, 850],
        [446, 850],
      ],
    },
    {
      id: 'fifth-516',
      roomId: 'fifth-516',
      title: 'Workshop / Studio 516',
      cx: 454,
      cy: 898,
      height: 28,
      priority: 9,
      tint: '#f8aebc',
      badgeBg: '#b45309',
      icon: 'building',
      poly: [
        [414, 854],
        [494, 854],
        [494, 942],
        [414, 942],
      ],
    },
    {
      id: 'fifth-515',
      roomId: 'fifth-515',
      title: 'Applied Art 517',
      cx: 537,
      cy: 898,
      height: 28,
      priority: 9,
      tint: '#f8aebc',
      badgeBg: '#b45309',
      icon: 'building',
      poly: [
        [498, 854],
        [576, 854],
        [576, 942],
        [498, 942],
      ],
    },
  ],
}

const SIXTH_CONFIG: Floor3DConfig = {
  floorId: 'sixth',
  boardW: 933,
  boardH: 1024,
  centerX: 460,
  centerZ: 500,
  defaultTarget: [522, 551],
  defaultOffset: [-125, 225, 240],
  userPin: {
    x: 522,
    y: 551,
    label: 'You are here · Main Lobby',
  },
  footprintPoly: [
    [292, 30],
    [396, 30],
    [396, 68],
    [454, 64],
    [464, 134],
    [512, 200],
    [632, 418],
    [582, 454],
    [588, 552],
    [584, 748],
    [628, 748],
    [628, 806],
    [584, 806],
    [584, 950],
    [408, 950],
    [408, 854],
    [418, 854],
    [418, 560],
    [398, 560],
    [398, 508],
    [468, 464],
    [414, 400],
    [352, 436],
    [294, 330],
    [292, 266],
  ],
  apronPoly: [
    [454, 536],
    [584, 534],
    [584, 588],
    [454, 588],
  ],
  walls: [
    [392, 68, 452, 68, 16],
    [452, 68, 462, 128, 16],
    [294, 266, 368, 266, 16],
    [294, 266, 308, 328, 16],
    [462, 420, 520, 498, 14],
    [480, 478, 524, 452, 14],
    [452, 488, 496, 462, 15],
    [496, 462, 522, 500, 15],
    [420, 596, 420, 850, 16],
    [582, 748, 626, 748, 16],
    [626, 748, 626, 802, 16],
    [582, 802, 626, 802, 16],
  ],
  stairs: [
    { cx: 424, cy: 94, width: 32, depth: 42, steps: 7, maxH: 13, rotationY: -0.52 },
    { cx: 324, cy: 288, width: 34, depth: 32, steps: 6, maxH: 11, rotationY: 0.45 },
    { cx: 554, cy: 556, width: 36, depth: 30, steps: 6, maxH: 11, rotationY: 0 },
    { cx: 604, cy: 774, width: 34, depth: 32, steps: 6, maxH: 11, rotationY: Math.PI / 2 },
  ],
  rooms: [
    {
      id: 'sixth-601',
      roomId: 'sixth-601',
      title: 'Classroom 601',
      cx: 344,
      cy: 71,
      height: 24,
      priority: 9,
      tint: '#c7e2ee',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [296, 36],
        [392, 36],
        [392, 106],
        [296, 106],
      ],
    },
    {
      id: 'sixth-602',
      roomId: 'sixth-602',
      title: 'Seminar Hall 602 & 603',
      cx: 333,
      cy: 188,
      height: 30,
      priority: 10,
      tint: '#b9cbee',
      badgeBg: '#6d28d9',
      icon: 'building',
      poly: [
        [296, 110],
        [370, 110],
        [370, 266],
        [296, 266],
      ],
    },
    {
      id: 'sixth-toilets-north',
      roomId: 'sixth-toilets',
      title: 'Washrooms',
      cx: 454,
      cy: 170,
      height: 20,
      priority: 6,
      tint: '#bfe9dc',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [428, 162],
        [462, 146],
        [480, 178],
        [436, 194],
      ],
    },
    {
      id: 'sixth-607-a',
      roomId: 'sixth-607-a',
      title: 'Tutorial 606-A',
      cx: 455,
      cy: 221,
      height: 24,
      priority: 7,
      tint: '#c7e1ec',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [408, 224],
        [486, 184],
        [504, 214],
        [424, 258],
      ],
    },
    {
      id: 'sixth-610',
      roomId: 'sixth-610',
      title: 'Tutorial 606',
      cx: 486,
      cy: 254,
      height: 24,
      priority: 7,
      tint: '#c7e0ec',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [440, 254],
        [508, 220],
        [526, 250],
        [458, 282],
      ],
    },
    {
      id: 'sixth-607',
      roomId: 'sixth-607',
      title: 'Language Room',
      cx: 504,
      cy: 284,
      height: 24,
      priority: 7,
      tint: '#c7e0eb',
      badgeBg: '#0f766e',
      icon: 'sparkle',
      poly: [
        [466, 286],
        [528, 254],
        [544, 280],
        [474, 316],
      ],
    },
    {
      id: 'sixth-606',
      roomId: 'sixth-606',
      title: 'Computer Lab 607',
      cx: 526,
      cy: 322,
      height: 26,
      priority: 8,
      tint: '#faadc2',
      badgeBg: '#0f766e',
      icon: 'monitor',
      poly: [
        [482, 320],
        [548, 286],
        [572, 324],
        [502, 362],
      ],
    },
    {
      id: 'sixth-608',
      roomId: 'sixth-608',
      title: 'Staff Lounge 608',
      cx: 550,
      cy: 363,
      height: 24,
      priority: 7,
      tint: '#f9c0af',
      badgeBg: '#6d28d9',
      icon: 'users',
      poly: [
        [510, 364],
        [576, 330],
        [594, 360],
        [518, 394],
      ],
    },
    {
      id: 'sixth-609',
      roomId: 'sixth-609',
      title: 'Classroom 609',
      cx: 578,
      cy: 407,
      height: 24,
      priority: 8,
      tint: '#c7e1ed',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [532, 402],
        [598, 366],
        [626, 412],
        [556, 450],
      ],
    },
    {
      id: 'sixth-603-604',
      roomId: 'sixth-603-604',
      title: 'Boys Room 604 & 605',
      cx: 356,
      cy: 365,
      height: 28,
      priority: 9,
      tint: '#c5c9ed',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [302, 332],
        [368, 308],
        [412, 398],
        [356, 428],
      ],
    },
    {
      id: 'sixth-602-a',
      roomId: 'sixth-602-a',
      title: 'First Aid 610-A',
      cx: 472,
      cy: 488,
      height: 20,
      priority: 8,
      tint: '#bfe9dc',
      badgeBg: '#dc2626',
      icon: 'first-aid',
      poly: [
        [452, 482],
        [478, 468],
        [492, 494],
        [468, 510],
      ],
    },
    {
      id: 'sixth-toilets-mid',
      roomId: 'sixth-toilets',
      title: 'Washrooms',
      cx: 560,
      cy: 504,
      height: 20,
      priority: 6,
      tint: '#bfe9dc',
      badgeBg: '#0d9488',
      icon: 'users',
      poly: [
        [530, 472],
        [558, 460],
        [584, 506],
        [580, 542],
        [544, 542],
      ],
    },
    {
      id: 'sixth-611',
      roomId: 'sixth-611',
      title: 'IQAC / Exam 611',
      cx: 443,
      cy: 527,
      height: 24,
      priority: 8,
      tint: '#ece8ad',
      badgeBg: '#d97706',
      icon: 'admin',
      poly: [
        [402, 516],
        [454, 492],
        [480, 552],
        [410, 552],
      ],
    },
    {
      id: 'sixth-612',
      roomId: 'sixth-612',
      title: 'Classroom 612',
      cx: 511,
      cy: 621,
      height: 24,
      priority: 9,
      tint: '#c7e1ed',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [446, 598],
        [576, 598],
        [576, 644],
        [446, 644],
      ],
    },
    {
      id: 'sixth-613-a',
      roomId: 'sixth-613',
      title: 'Classroom 613',
      cx: 511,
      cy: 673,
      height: 24,
      priority: 8,
      tint: '#c6e1ed',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [446, 650],
        [576, 650],
        [576, 696],
        [446, 696],
      ],
    },
    {
      id: 'sixth-613-b',
      roomId: 'sixth-613',
      title: 'Classroom 613',
      cx: 511,
      cy: 725,
      height: 24,
      priority: 7,
      tint: '#c7e2ed',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [446, 702],
        [576, 702],
        [576, 748],
        [446, 748],
      ],
    },
    {
      id: 'sixth-614',
      roomId: 'sixth-614',
      title: 'Classroom 614',
      cx: 510,
      cy: 777,
      height: 24,
      priority: 8,
      tint: '#c6e1ed',
      badgeBg: '#2563eb',
      icon: 'pen',
      poly: [
        [446, 754],
        [574, 754],
        [574, 800],
        [446, 800],
      ],
    },
    {
      id: 'sixth-616',
      roomId: 'sixth-616',
      title: 'Principal Cabin 615',
      cx: 483,
      cy: 829,
      height: 24,
      priority: 8,
      tint: '#f8c3b2',
      badgeBg: '#6d28d9',
      icon: 'admin',
      poly: [
        [444, 808],
        [522, 808],
        [522, 850],
        [444, 850],
      ],
    },
    {
      id: 'sixth-613-faculty',
      roomId: 'sixth-613',
      title: 'Faculty 615-A',
      cx: 550,
      cy: 828,
      height: 24,
      priority: 7,
      tint: '#f7c4b3',
      badgeBg: '#6d28d9',
      icon: 'users',
      poly: [
        [526, 806],
        [574, 806],
        [574, 850],
        [526, 850],
      ],
    },
    {
      id: 'sixth-615',
      roomId: 'sixth-615',
      title: 'Library 616',
      cx: 456,
      cy: 900,
      height: 30,
      priority: 10,
      tint: '#99e1ee',
      badgeBg: '#1d4ed8',
      icon: 'book',
      poly: [
        [416, 856],
        [496, 856],
        [496, 944],
        [416, 944],
      ],
    },
    {
      id: 'sixth-605',
      roomId: 'sixth-605',
      title: 'Digital Library',
      cx: 537,
      cy: 900,
      height: 30,
      priority: 10,
      tint: '#99e1ee',
      badgeBg: '#1d4ed8',
      icon: 'book',
      poly: [
        [498, 856],
        [576, 856],
        [576, 944],
        [498, 944],
      ],
    },
  ],
}

export const INDOOR_3D_CONFIGS: Record<string, Floor3DConfig> = {
  ground: GROUND_CONFIG,
  first: FIRST_CONFIG,
  second: SECOND_CONFIG,
  third: THIRD_CONFIG,
  fourth: FOURTH_CONFIG,
  fifth: FIFTH_CONFIG,
  sixth: SIXTH_CONFIG,
}

export interface FloorRoomVisual {
  anchor: FloorRoomAnchor
  group: THREE.Group
  mesh: THREE.Mesh
  topMat: THREE.MeshStandardMaterial
  wallMat: THREE.MeshStandardMaterial
  edgeMat: THREE.LineBasicMaterial
  defaultEdgeColor: string
  isCirculation: boolean
}

function getRoom3DPalette(anchor: FloorRoomAnchor): { top: string; wall: string; edge: string } {
  const title = anchor.title.toLowerCase()
  const badge = anchor.badgeBg.toLowerCase()

  if (anchor.icon === 'first-aid' || badge === '#dc2626' || title.includes('first aid')) {
    return { top: '#fda4af', wall: '#fff1f2', edge: '#e11d48' }
  }
  if (anchor.icon === 'book' || badge === '#1d4ed8' || title.includes('library') || title.includes('reading') || title.includes('reference')) {
    return { top: '#67e8f9', wall: '#ecfeff', edge: '#0891b2' }
  }
  if (title.includes('washroom') || title.includes('toilet') || badge === '#0d9488') {
    if (title.includes('boys') || title.includes('girls') || title.includes('common')) {
      return { top: '#a5b4fc', wall: '#eef2ff', edge: '#6366f1' }
    }
    return { top: '#5eead4', wall: '#f0fdfa', edge: '#0d9488' }
  }
  if (title.includes('canteen') || title.includes('kitchen') || badge === '#ea580c') {
    return { top: '#fed7aa', wall: '#fff7ed', edge: '#ea580c' }
  }
  if (title.includes('seminar') || title.includes('auditorium') || title.includes('board room')) {
    return { top: '#c4b5fd', wall: '#f5f3ff', edge: '#7c3aed' }
  }
  if (badge === '#d97706' || anchor.icon === 'admin' || title.includes('office') || title.includes('principal') || title.includes('accounts') || title.includes('registrar') || title.includes('exam') || title.includes('iqac')) {
    return { top: '#fde078', wall: '#fefce8', edge: '#ca8a04' }
  }
  if (badge === '#6d28d9' || title.includes('faculty') || title.includes('staff') || title.includes('trustee') || title.includes('pa ') || title.includes('hod')) {
    return { top: '#fdbc9e', wall: '#fff4ef', edge: '#ea580c' }
  }
  if (badge === '#b45309' || title.includes('workshop') || title.includes('studio') || title.includes('drawing') || title.includes('display')) {
    return { top: '#fdba74', wall: '#fff7ed', edge: '#d97706' }
  }
  if (badge === '#0f766e' || anchor.icon === 'sparkle' || anchor.icon === 'monitor' || title.includes('lab')) {
    return { top: '#f9a8d4', wall: '#fdf2f8', edge: '#db2777' }
  }
  if (badge === '#2563eb' || anchor.icon === 'pen' || title.includes('classroom') || title.includes('tutorial') || title.includes('applied art')) {
    return { top: '#7cc4fa', wall: '#eff6ff', edge: '#2563eb' }
  }
  return { top: anchor.tint, wall: '#f8fafc', edge: '#64748b' }
}

export interface IndoorFloor3DHandles {
  root: THREE.Group
  rooms: Map<string, FloorRoomVisual>
  clickableMeshes: THREE.Mesh[]
  selectionRing: THREE.Mesh
  routeGroup: THREE.Group
  userPinGroup: THREE.Group
  userPinRing: THREE.Mesh
  disposables: Array<{ dispose: () => void }>
}

function buildExtrudedPoly(
  poly: Array<[number, number]>,
  centerX: number,
  centerZ: number,
  height: number,
  bevel = false,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  poly.forEach(([px, py], index) => {
    const sx = px - centerX
    const sy = -(py - centerZ)
    if (index === 0) shape.moveTo(sx, sy)
    else shape.lineTo(sx, sy)
  })
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: bevel,
    bevelThickness: bevel ? 0.6 : 0,
    bevelSize: bevel ? 0.6 : 0,
    bevelSegments: bevel ? 1 : 0,
  })
  geo.rotateX(-Math.PI / 2)
  geo.computeVertexNormals()
  return geo
}

function addWhiteWallSegment(
  group: THREE.Group,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  height: number,
  config: Floor3DConfig,
  topMat: THREE.Material,
  sideMat: THREE.Material,
  edgeMat: THREE.LineBasicMaterial,
  track: <T extends { dispose: () => void }>(item: T) => T,
) {
  const len = Math.hypot(x2 - x1, y2 - y1)
  if (len < 1) return
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const midX = (x1 + x2) / 2
  const midY = (y1 + y2) / 2

  const geo = track(new THREE.BoxGeometry(len + thickness * 0.5, height, thickness))
  const mesh = new THREE.Mesh(geo, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat])
  mesh.position.set(midX - config.centerX, height / 2 + 0.2, midY - config.centerZ)
  mesh.rotation.y = -angle
  mesh.castShadow = true
  mesh.receiveShadow = true
  group.add(mesh)

  const edges = new THREE.LineSegments(track(new THREE.EdgesGeometry(geo, 30)), edgeMat)
  edges.position.copy(mesh.position)
  edges.rotation.copy(mesh.rotation)
  group.add(edges)
}

function addStaircase(
  group: THREE.Group,
  spec: FloorStairSpec,
  config: Floor3DConfig,
  stepMat: THREE.Material,
  edgeMat: THREE.LineBasicMaterial,
  track: <T extends { dispose: () => void }>(item: T) => T,
) {
  const stairGroup = new THREE.Group()
  stairGroup.position.set(spec.cx - config.centerX, 0.2, spec.cy - config.centerZ)
  stairGroup.rotation.y = spec.rotationY

  const treadDepth = spec.depth / spec.steps
  for (let i = 0; i < spec.steps; i++) {
    const h = ((i + 1) / spec.steps) * spec.maxH
    const geo = track(new THREE.BoxGeometry(spec.width, h, treadDepth * 1.02))
    const mesh = new THREE.Mesh(geo, stepMat)
    mesh.position.set(0, h / 2, -spec.depth / 2 + (i + 0.5) * treadDepth)
    mesh.castShadow = true
    mesh.receiveShadow = true
    stairGroup.add(mesh)

    const edges = new THREE.LineSegments(track(new THREE.EdgesGeometry(geo, 30)), edgeMat)
    edges.position.copy(mesh.position)
    stairGroup.add(edges)
  }
  group.add(stairGroup)
}

export function buildIndoorFloor3DScene(config: Floor3DConfig): IndoorFloor3DHandles {
  const root = new THREE.Group()
  const disposables: Array<{ dispose: () => void }> = []
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item)
    return item
  }

  // Clean warm limestone plinth & forest studio base
  const lawnBaseGeo = track(new THREE.BoxGeometry(1080, 18, 1180))
  const lawnBaseMat = track(
    new THREE.MeshStandardMaterial({ color: '#1f4d24', roughness: 0.9, metalness: 0.02 }),
  )
  const lawnBase = new THREE.Mesh(lawnBaseGeo, lawnBaseMat)
  lawnBase.position.set(config.boardW / 2 - config.centerX, -22, config.boardH / 2 - config.centerZ)
  lawnBase.receiveShadow = true
  root.add(lawnBase)

  const earthEdgeGeo = track(new THREE.BoxGeometry(1076, 12, 1176))
  const earthEdgeMat = track(
    new THREE.MeshStandardMaterial({ color: '#18311b', roughness: 0.95, metalness: 0.01 }),
  )
  const earthEdge = new THREE.Mesh(earthEdgeGeo, earthEdgeMat)
  earthEdge.position.set(config.boardW / 2 - config.centerX, -34, config.boardH / 2 - config.centerZ)
  root.add(earthEdge)

  // Warm ivory architectural presentation plinth
  const boardGeo = track(new THREE.BoxGeometry(config.boardW + 10, 14, config.boardH + 10))
  const boardMat = track(
    new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: 0.84, metalness: 0.01 }),
  )
  const board = new THREE.Mesh(boardGeo, boardMat)
  board.position.set(config.boardW / 2 - config.centerX, -7.2, config.boardH / 2 - config.centerZ)
  board.receiveShadow = true
  board.castShadow = true
  root.add(board)

  // Crisp pure white architectural floor plate tracing the building footprint
  const interiorFloorGeo = track(buildExtrudedPoly(config.footprintPoly, config.centerX, config.centerZ, 1.2, false))
  const interiorFloorMat = track(
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.78, metalness: 0.01 }),
  )
  const interiorFloor = new THREE.Mesh(interiorFloorGeo, interiorFloorMat)
  interiorFloor.position.y = -1.0
  interiorFloor.receiveShadow = true
  root.add(interiorFloor)

  // Lobby welcome threshold apron
  const apronGeo = track(buildExtrudedPoly(config.apronPoly, config.centerX, config.centerZ, 1.4, false))
  const apronMat = track(
    new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.76, metalness: 0.01 }),
  )
  const apron = new THREE.Mesh(apronGeo, apronMat)
  apron.position.y = -0.6
  apron.receiveShadow = true
  root.add(apron)

  // Crisp architectural walls & staircases
  const archGroup = new THREE.Group()
  const whiteWallTopMat = track(
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.48, metalness: 0.01 }),
  )
  const whiteWallSideMat = track(
    new THREE.MeshStandardMaterial({ color: '#ece8df', roughness: 0.68, metalness: 0.02 }),
  )
  const whiteWallEdgeMat = track(
    new THREE.LineBasicMaterial({ color: '#94a3b8', transparent: true, opacity: 0.75 }),
  )

  for (const [x1, y1, x2, y2, h] of config.walls) {
    addWhiteWallSegment(
      archGroup,
      x1,
      y1,
      x2,
      y2,
      6,
      h,
      config,
      whiteWallTopMat,
      whiteWallSideMat,
      whiteWallEdgeMat,
      track,
    )
  }

  const stairMat = track(
    new THREE.MeshStandardMaterial({ color: '#f1ede4', roughness: 0.68, metalness: 0.02 }),
  )
  const stairEdgeMat = track(
    new THREE.LineBasicMaterial({ color: '#64748b', transparent: true, opacity: 0.65 }),
  )
  for (const spec of config.stairs) {
    addStaircase(archGroup, spec, config, stairMat, stairEdgeMat, track)
  }
  root.add(archGroup)

  // Vibrant colour-coded 3D extruded rooms with luminous walls and crisp category edges
  const rooms = new Map<string, FloorRoomVisual>()
  const clickableMeshes: THREE.Mesh[] = []

  for (const anchor of config.rooms) {
    const group = new THREE.Group()
    group.userData.roomId = anchor.roomId
    group.userData.anchorId = anchor.id
    const isCirculation = anchor.height <= 4
    const palette = getRoom3DPalette(anchor)

    const geo = track(buildExtrudedPoly(anchor.poly, config.centerX, config.centerZ, anchor.height, !isCirculation))
    const topMat = track(
      isCirculation
        ? new THREE.MeshStandardMaterial({
            color: palette.top,
            roughness: 0.8,
            transparent: true,
            opacity: 0.04,
            depthWrite: false,
          })
        : new THREE.MeshStandardMaterial({
            color: palette.top,
            roughness: 0.46,
            metalness: 0.02,
          }),
    )
    const wallMat = track(
      isCirculation
        ? new THREE.MeshStandardMaterial({
            color: palette.wall,
            roughness: 0.8,
            transparent: true,
            opacity: 0.04,
            depthWrite: false,
          })
        : new THREE.MeshStandardMaterial({
            color: palette.wall,
            roughness: 0.62,
            metalness: 0.02,
          }),
    )

    const mesh = new THREE.Mesh(geo, [topMat, wallMat])
    mesh.position.y = 0.2
    mesh.castShadow = !isCirculation
    mesh.receiveShadow = true
    mesh.userData.roomId = anchor.roomId
    mesh.userData.anchorId = anchor.id
    group.add(mesh)

    const edgeGeo = track(new THREE.EdgesGeometry(geo, 22))
    const edgeMat = track(
      new THREE.LineBasicMaterial({
        color: isCirculation ? '#94a3b8' : palette.edge,
        transparent: true,
        opacity: isCirculation ? 0.16 : 0.72,
      }),
    )
    const edges = new THREE.LineSegments(edgeGeo, edgeMat)
    edges.position.y = 0.2
    group.add(edges)

    clickableMeshes.push(mesh)
    rooms.set(anchor.id, {
      anchor,
      group,
      mesh,
      topMat,
      wallMat,
      edgeMat,
      defaultEdgeColor: isCirculation ? '#94a3b8' : palette.edge,
      isCirculation,
    })
    root.add(group)
  }

  // Highlight pulse ring on the currently selected 3D room
  const selectionRingGeo = track(new THREE.RingGeometry(12, 21, 36))
  selectionRingGeo.rotateX(-Math.PI / 2)
  const selectionRingMat = track(
    new THREE.MeshBasicMaterial({
      color: '#f59e0b',
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    }),
  )
  const selectionRing = new THREE.Mesh(selectionRingGeo, selectionRingMat)
  selectionRing.visible = false
  root.add(selectionRing)

  // 3D "You Are Here" crimson pin matching the Outdoor Main Gate pin
  const userPinGroup = new THREE.Group()
  const pinMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ef2323',
      roughness: 0.28,
      metalness: 0.12,
      emissive: '#7f1d1d',
      emissiveIntensity: 0.25,
    }),
  )
  const whiteMat = track(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 }))

  const pinCone = new THREE.Mesh(track(new THREE.ConeGeometry(8.5, 19, 24)), pinMat)
  pinCone.rotation.x = Math.PI
  pinCone.position.y = 14
  pinCone.castShadow = true
  userPinGroup.add(pinCone)

  const pinHead = new THREE.Mesh(track(new THREE.SphereGeometry(10.5, 24, 24)), pinMat)
  pinHead.position.y = 26
  pinHead.castShadow = true
  userPinGroup.add(pinHead)

  const pinCore = new THREE.Mesh(track(new THREE.SphereGeometry(4, 16, 16)), whiteMat)
  pinCore.position.set(0, 26, -7.2)
  userPinGroup.add(pinCore)

  const ringGeo = track(new THREE.RingGeometry(12, 17, 32))
  ringGeo.rotateX(-Math.PI / 2)
  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: '#ef2323',
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    }),
  )
  const userPinRing = new THREE.Mesh(ringGeo, ringMat)
  userPinRing.position.y = 1.2
  userPinGroup.add(userPinRing)

  userPinGroup.position.copy(floorImgToWorld(config.userPin.x, config.userPin.y, config, 0.5))
  root.add(userPinGroup)

  const routeGroup = new THREE.Group()
  root.add(routeGroup)

  return {
    root,
    rooms,
    clickableMeshes,
    selectionRing,
    routeGroup,
    userPinGroup,
    userPinRing,
    disposables,
  }
}

export function getIndoorRouteMidpoint(points: Array<[number, number]>): [number, number] | null {
  if (points.length === 0) return null
  if (points.length === 1) return points[0]
  let total = 0
  for (let i = 1; i < points.length; i++) {
    total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1])
  }
  const half = total / 2
  let walked = 0
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    const seg = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (walked + seg >= half && seg > 0) {
      const t = (half - walked) / seg
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    }
    walked += seg
  }
  return points[Math.floor(points.length / 2)]
}

export function rebuildIndoorRoute3D(
  routeGroup: THREE.Group,
  route: GroundRouteResult | null,
  config: Pick<Floor3DConfig, 'centerX' | 'centerZ'>,
) {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  while (routeGroup.children.length > 0) {
    const child = routeGroup.children[0]
    routeGroup.remove(child)
    child.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        geometries.add(node.geometry)
        if (Array.isArray(node.material)) node.material.forEach((m) => materials.add(m))
        else materials.add(node.material)
      }
    })
  }
  geometries.forEach((g) => g.dispose())
  materials.forEach((m) => m.dispose())

  if (!route || route.points.length === 0) return

  const worldPoints = route.points.map(([px, py]) => floorImgToWorld(px, py, config, 3.0))
  const startPt = worldPoints[0]
  const endPt = worldPoints[worldPoints.length - 1]

  if (worldPoints.length >= 2) {
    const dotCasingGeo = new THREE.CylinderGeometry(4.9, 4.9, 1.1, 18)
    const dotCasingMat = new THREE.MeshBasicMaterial({ color: '#1e1b4b' })
    const dotGeo = new THREE.CylinderGeometry(3.4, 3.4, 1.9, 18)
    const dotMat = new THREE.MeshStandardMaterial({
      color: '#3440f5',
      emissive: '#222ee0',
      emissiveIntensity: 0.45,
      roughness: 0.25,
    })

    const spacing = 10
    for (let i = 1; i < worldPoints.length; i++) {
      const a = worldPoints[i - 1]
      const b = worldPoints[i]
      const segLen = a.distanceTo(b)
      if (segLen < 3) continue
      const steps = Math.max(1, Math.floor(segLen / spacing))
      for (let s = 0; s <= steps; s++) {
        const t = s / steps
        if (i === 1 && t * segLen < 10) continue
        if (i === worldPoints.length - 1 && (1 - t) * segLen < 12) continue
        const px = a.x + (b.x - a.x) * t
        const pz = a.z + (b.z - a.z) * t

        const casing = new THREE.Mesh(dotCasingGeo, dotCasingMat)
        casing.position.set(px, 2.5, pz)
        const dot = new THREE.Mesh(dotGeo, dotMat)
        dot.position.set(px, 3.0, pz)
        routeGroup.add(casing, dot)
      }
    }

    const originBorder = new THREE.Mesh(
      new THREE.CylinderGeometry(8.6, 8.6, 1.4, 22),
      new THREE.MeshBasicMaterial({ color: '#0f172a' }),
    )
    originBorder.position.set(startPt.x, 2.8, startPt.z)
    const originFill = new THREE.Mesh(
      new THREE.CylinderGeometry(6.2, 6.2, 2.2, 22),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 }),
    )
    originFill.position.set(startPt.x, 3.2, startPt.z)
    routeGroup.add(originBorder, originFill)
  }

  // Red 3D arrival pin at the destination room threshold
  const destPin = new THREE.Group()
  const destMat = new THREE.MeshStandardMaterial({
    color: '#ef2323',
    roughness: 0.24,
    metalness: 0.14,
  })
  const destWhite = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 })

  const destBase = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 1.4, 22), destWhite)
  destBase.position.y = 1.0
  destPin.add(destBase)

  const destCone = new THREE.Mesh(new THREE.ConeGeometry(7.2, 15.5, 22), destMat)
  destCone.rotation.x = Math.PI
  destCone.position.y = 10.5
  destCone.castShadow = true
  destPin.add(destCone)

  const destBall = new THREE.Mesh(new THREE.SphereGeometry(8.6, 22, 22), destMat)
  destBall.position.y = 20
  destBall.castShadow = true
  destPin.add(destBall)

  const destHole = new THREE.Mesh(new THREE.SphereGeometry(3.2, 14, 14), destWhite)
  destHole.position.set(0, 20, -6.2)
  destPin.add(destHole)

  destPin.position.set(endPt.x, 2.2, endPt.z)
  routeGroup.add(destPin)
}
