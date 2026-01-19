import { Position } from '../../types';

export type RouteDepth = 'short' | 'medium' | 'deep';
export type BreakDirection = 'inside' | 'outside' | 'vertical' | 'back';

export interface RouteSegment {
  type: 'stem' | 'break' | 'finish';
  length: number;              // Yards
  angle: number;               // Degrees from vertical (0 = upfield)
  curve?: number;              // Optional curve radius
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
    description: 'Quick stop route',
    coachingPoints: ['Sell vertical', 'Sharp breakdown'],
    bestAgainst: ['Off coverage'],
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
    description: 'Gain width immediately',
    coachingPoints: ['Eyes to QB'],
    bestAgainst: ['Blitz'],
    segments: [
      { type: 'stem', length: 1, angle: 0 },
      { type: 'break', length: 5, angle: 90 }
    ]
  },
  {
    id: 'slant',
    number: 2,
    name: 'Slant',
    shortName: 'SL',
    depth: 'short',
    depthYards: 5,
    breakDirection: 'inside',
    breakAngle: -45,
    color: '#10B981',
    icon: 'slant',
    description: '45 degree inside break',
    coachingPoints: ['Win inside release'],
    bestAgainst: ['Man'],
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
    description: 'Break back toward sideline',
    coachingPoints: ['Sell go route'],
    bestAgainst: ['Cover 3'],
    segments: [
      { type: 'stem', length: 12, angle: 0 },
      { type: 'break', length: 4, angle: 135 }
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
    coachingPoints: ['Find the void'],
    bestAgainst: ['Zone'],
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
    description: 'Sharp 90-degree break',
    coachingPoints: ['Square cut'],
    bestAgainst: ['Cover 3'],
    segments: [
      { type: 'stem', length: 10, angle: 0 },
      { type: 'break', length: 6, angle: 90 }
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
    description: '90-degree break across field',
    coachingPoints: ['Hold safety'],
    bestAgainst: ['Cover 2'],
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
    description: 'Break to end zone corner',
    coachingPoints: ['Stem inside'],
    bestAgainst: ['Cover 3'],
    segments: [
      { type: 'stem', length: 12, angle: -10 },
      { type: 'break', length: 10, angle: 45 }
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
    description: 'Break to goal posts',
    coachingPoints: ['Win deep'],
    bestAgainst: ['Single high'],
    segments: [
      { type: 'stem', length: 12, angle: 5 },
      { type: 'break', length: 12, angle: -45 }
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
    description: 'Beat defender deep',
    coachingPoints: ['Win release'],
    bestAgainst: ['Man'],
    segments: [
      { type: 'stem', length: 25, angle: 0 }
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
    color: '#8B5CF6',
    icon: 'wheel',
    description: 'Arc upfield sideline',
    coachingPoints: ['Sell flat'],
    bestAgainst: ['Zone'],
    segments: [
      { type: 'stem', length: 5, angle: 90 },
      { type: 'break', length: 15, angle: 0 }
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
    breakAngle: 90,
    color: '#10B981',
    icon: 'swing',
    description: 'RB swing route',
    coachingPoints: ['Gain width'],
    bestAgainst: ['Blitz'],
    segments: [
      { type: 'break', length: 8, angle: 100 }
    ]
  }
];

export function routeToCanvasPoints(
  route: RouteDefinition,
  playerPos: Position,
  scale: number = 18.75, // Standard PIXELS_PER_YARD
  flipX: boolean = false
): Position[] {
  const points: Position[] = [{ ...playerPos }];
  let currentX = playerPos.x;
  let currentY = playerPos.y;

  for (const segment of route.segments) {
    let segmentAngle = segment.angle;
    if (flipX) segmentAngle = -segmentAngle;

    const radians = (segmentAngle - 90) * (Math.PI / 180);
    const length = segment.length * scale;
    
    currentX += Math.cos(radians) * length;
    currentY += Math.sin(radians) * length;
    points.push({ x: currentX, y: currentY });
  }

  return points;
}
