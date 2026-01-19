import { FieldPosition } from '../../types';

export type RouteDepth = 'short' | 'medium' | 'deep';
export type BreakDirection = 'inside' | 'outside' | 'vertical' | 'back';

export interface RouteSegment {
  type: 'stem' | 'break' | 'finish';
  length: number;              // Yards
  angle: number;               // Degrees from vertical (0 = upfield)
  curve?: number;              // Optional curve factor
}

export interface RouteDefinition {
  id: string;
  number: number;
  name: string;
  shortName: string;
  depth: RouteDepth;
  depthYards: number;
  breakDirection: BreakDirection;
  breakAngle: number;
  color: string;
  icon: string;
  description: string;
  coachingPoints: string[];
  bestAgainst: string[];
  segments: RouteSegment[];
}

export const ROUTE_DEFINITIONS: RouteDefinition[] = [
  {
    id: 'hitch',
    number: 0,
    name: 'Hitch',
    shortName: 'H',
    depth: 'short',
    depthYards: 5,
    breakDirection: 'back',
    breakAngle: 180,
    color: '#10B981',
    icon: 'hitch',
    description: 'Quick stop route, turn back to QB',
    coachingPoints: ['Sell vertical release', 'Sharp breakdown', 'Come back to ball'],
    bestAgainst: ['Off coverage', 'Zone'],
    segments: [
      { type: 'stem', length: 5, angle: 0 },
      { type: 'break', length: 1, angle: 180 }
    ]
  },
  {
    id: 'flat',
    number: 1,
    name: 'Flat',
    shortName: 'F',
    depth: 'short',
    depthYards: 2,
    breakDirection: 'outside',
    breakAngle: 90,
    color: '#10B981',
    icon: 'flat',
    description: 'Quick out to the flat',
    coachingPoints: ['Get width before depth', 'Eyes to QB immediately'],
    bestAgainst: ['Man', 'Blitz'],
    segments: [
      { type: 'stem', length: 1, angle: 0 },
      { type: 'break', length: 6, angle: 90 }
    ]
  },
  {
    id: 'slant',
    number: 2,
    name: 'Slant',
    shortName: 'SL',
    depth: 'short',
    depthYards: 3,
    breakDirection: 'inside',
    breakAngle: -45,
    color: '#10B981',
    icon: 'slant',
    description: 'Quick inside break at 45 degrees',
    coachingPoints: ['Win inside release', 'Aggressive break'],
    bestAgainst: ['Man', 'Press'],
    segments: [
      { type: 'stem', length: 3, angle: 0 },
      { type: 'break', length: 8, angle: -45 }
    ]
  },
  {
    id: 'comeback',
    number: 3,
    name: 'Comeback',
    shortName: 'CB',
    depth: 'medium',
    depthYards: 12,
    breakDirection: 'back',
    breakAngle: 135,
    color: '#F59E0B',
    icon: 'comeback',
    description: 'Deep stem, break back toward sideline',
    coachingPoints: ['Sell the go route', 'Plant and drive downhill'],
    bestAgainst: ['Off coverage', 'Cover 3'],
    segments: [
      { type: 'stem', length: 12, angle: 0 },
      { type: 'break', length: 5, angle: 135 }
    ]
  },
  {
    id: 'curl',
    number: 4,
    name: 'Curl',
    shortName: 'C',
    depth: 'medium',
    depthYards: 12,
    breakDirection: 'back',
    breakAngle: 180,
    color: '#F59E0B',
    icon: 'curl',
    description: 'Vertical stem, turn back inside',
    coachingPoints: ['Push to landmark depth', 'Find the soft spot in zone'],
    bestAgainst: ['Zone', 'Cover 2'],
    segments: [
      { type: 'stem', length: 12, angle: 0 },
      { type: 'break', length: 2, angle: 180 }
    ]
  },
  {
    id: 'out',
    number: 5,
    name: 'Out',
    shortName: 'O',
    depth: 'medium',
    depthYards: 10,
    breakDirection: 'outside',
    breakAngle: 90,
    color: '#F59E0B',
    icon: 'out',
    description: 'Sharp 90-degree break to sideline',
    coachingPoints: ['Vertical stem - no drift', 'Square cut', 'Burst out of break'],
    bestAgainst: ['Man', 'Cover 3'],
    segments: [
      { type: 'stem', length: 10, angle: 0 },
      { type: 'break', length: 7, angle: 90 }
    ]
  },
  {
    id: 'dig',
    number: 6,
    name: 'Dig',
    shortName: 'D',
    depth: 'medium',
    depthYards: 12,
    breakDirection: 'inside',
    breakAngle: -90,
    color: '#F59E0B',
    icon: 'dig',
    description: '90-degree break across the field',
    coachingPoints: ['Push vertical to move safety', 'Flatten vs man'],
    bestAgainst: ['Cover 2', 'Cover 4'],
    segments: [
      { type: 'stem', length: 12, angle: 0 },
      { type: 'break', length: 10, angle: -90 }
    ]
  },
  {
    id: 'corner',
    number: 7,
    name: 'Corner',
    shortName: 'CN',
    depth: 'deep',
    depthYards: 15,
    breakDirection: 'outside',
    breakAngle: 45,
    color: '#EF4444',
    icon: 'corner',
    description: 'Break to corner of end zone',
    coachingPoints: ['Stem inside to hold safety', 'Break to pylon'],
    bestAgainst: ['Cover 3', 'Single high'],
    segments: [
      { type: 'stem', length: 12, angle: -10 },
      { type: 'break', length: 12, angle: 45 }
    ]
  },
  {
    id: 'post',
    number: 8,
    name: 'Post',
    shortName: 'P',
    depth: 'deep',
    depthYards: 15,
    breakDirection: 'inside',
    breakAngle: -45,
    color: '#EF4444',
    icon: 'post',
    description: 'Break to the goal posts',
    coachingPoints: ['Attack the near upright', 'Win inside release'],
    bestAgainst: ['Cover 1', 'Cover 3'],
    segments: [
      { type: 'stem', length: 12, angle: 5 },
      { type: 'break', length: 15, angle: -45 }
    ]
  },
  {
    id: 'go',
    number: 9,
    name: 'Go',
    shortName: 'G',
    depth: 'deep',
    depthYards: 20,
    breakDirection: 'vertical',
    breakAngle: 0,
    color: '#EF4444',
    icon: 'go',
    description: 'Straight vertical clearout',
    coachingPoints: ['Win release', 'Stack defender', 'High point ball'],
    bestAgainst: ['Press man', 'Cover 2 hole'],
    segments: [
      { type: 'stem', length: 30, angle: 0 }
    ]
  },
  {
    id: 'wheel',
    number: 10,
    name: 'Wheel',
    shortName: 'WH',
    depth: 'deep',
    depthYards: 15,
    breakDirection: 'outside',
    breakAngle: 0,
    color: '#A855F7',
    icon: 'wheel',
    description: 'Arc release, turn up sideline',
    coachingPoints: ['Sell flat initially', 'Accelerate through turn'],
    bestAgainst: ['Zone', 'LB matchup'],
    segments: [
      { type: 'stem', length: 4, angle: 90 },
      { type: 'break', length: 20, angle: 0 }
    ]
  },
  {
    id: 'swing',
    number: 11,
    name: 'Swing',
    shortName: 'SW',
    depth: 'short',
    depthYards: 0,
    breakDirection: 'outside',
    breakAngle: 100,
    color: '#10B981',
    icon: 'swing',
    description: 'Backfield swing route',
    coachingPoints: ['Gain width immediately', 'Head up for ball'],
    bestAgainst: ['Blitz', 'Man'],
    segments: [
      { type: 'break', length: 10, angle: 110 }
    ]
  }
];

export function routeToCanvasPoints(
  route: RouteDefinition,
  playerFieldPos: FieldPosition,
  scale: number = 18.75, // Standard PIXELS_PER_YARD
  flipX: boolean = false
): Array<{x: number, y: number}> {
  const points = [{ x: playerFieldPos.fieldX, y: playerFieldPos.fieldY }];
  let currentX = playerFieldPos.fieldX;
  let currentY = playerFieldPos.fieldY;

  for (const segment of route.segments) {
    let segmentAngle = segment.angle;
    if (flipX) segmentAngle = -segmentAngle;

    // Convert football angle (0 = upfield) to canvas radians
    const radians = (segmentAngle - 90) * (Math.PI / 180);
    const length = segment.length; // Staying in yards
    
    currentX += Math.cos(radians) * length;
    currentY += Math.sin(radians) * length;
    points.push({ x: currentX, y: currentY });
  }

  return points;
}