import { Position } from '../../types/index';
import { RoutePoint } from '../../types/index';

/**
 * Douglas-Peucker path simplification algorithm
 * Reduces point count while preserving shape
 */
export function simplifyPath(points: Position[], tolerance: number = 3): Position[] {
  if (points.length <= 2) return points;

  let maxDistance = 0;
  let maxIndex = 0;
  
  const start = points[0];
  const end = points[points.length - 1];

  for (let i = 1; i < points.length - 1; i++) {
    const distance = perpendicularDistance(points[i], start, end);
    if (distance > maxDistance) {
      maxDistance = distance;
      maxIndex = i;
    }
  }

  if (maxDistance > tolerance) {
    const left = simplifyPath(points.slice(0, maxIndex + 1), tolerance);
    const right = simplifyPath(points.slice(maxIndex), tolerance);
    return [...left.slice(0, -1), ...right];
  }

  return [start, end];
}

function perpendicularDistance(point: Position, lineStart: Position, lineEnd: Position): number {
  const dx = lineEnd.x - lineStart.x;
  const dy = lineEnd.y - lineStart.y;
  const lengthSq = dx * dx + dy * dy;
  
  if (lengthSq === 0) return Math.hypot(point.x - lineStart.x, point.y - lineStart.y);
  
  const t = Math.max(0, Math.min(1, ((point.x - lineStart.x) * dx + (point.y - lineStart.y) * dy) / lengthSq));
  const projX = lineStart.x + t * dx;
  const projY = lineStart.y + t * dy;
  
  return Math.hypot(point.x - projX, point.y - projY);
}

/**
 * Catmull-Rom spline interpolation for smooth curves
 */
export function smoothPath(points: Position[], tension: number = 0.5, segments: number = 10): Position[] {
  if (points.length < 3) return points;

  const result: Position[] = [];
  const extended = [points[0], ...points, points[points.length - 1]];

  for (let i = 1; i < extended.length - 2; i++) {
    const p0 = extended[i - 1];
    const p1 = extended[i];
    const p2 = extended[i + 1];
    const p3 = extended[i + 2];

    for (let t = 0; t < segments; t++) {
      const tNorm = t / segments;
      result.push(catmullRomPoint(p0, p1, p2, p3, tNorm, tension));
    }
  }

  result.push(points[points.length - 1]);
  return result;
}

function catmullRomPoint(p0: Position, p1: Position, p2: Position, p3: Position, t: number, tension: number): Position {
  const t2 = t * t;
  const t3 = t2 * t;
  const s = (1 - tension) / 2;

  const b0 = -s * t3 + 2 * s * t2 - s * t;
  const b1 = (2 - s) * t3 + (s - 3) * t2 + 1;
  const b2 = (s - 2) * t3 + (3 - 2 * s) * t2 + s * t;
  const b3 = s * t3 - s * t2;

  return {
    x: b0 * p0.x + b1 * p1.x + b2 * p2.x + b3 * p3.x,
    y: b0 * p0.y + b1 * p1.y + b2 * p2.y + b3 * p3.y
  };
}

export function shouldAddPoint(newPoint: Position, lastPoint: Position | null, minDistance: number = 5): boolean {
  if (!lastPoint) return true;
  return Math.hypot(newPoint.x - lastPoint.x, newPoint.y - lastPoint.y) >= minDistance;
}

// Fix: Convert Position array to RoutePoint array with required position object
export function pathToRoutePoints(path: Position[]): RoutePoint[] {
  if (path.length === 0) return [];
  const start = path[0];
  return path.map((pos, index) => ({
    id: `p${index}`,
    position: { x: pos.x, y: pos.y },
    relX: pos.x - start.x,
    relY: pos.y - start.y
  }));
}