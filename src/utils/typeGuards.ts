/**
 * Runtime type guards for validating data structures.
 * Used for defensive coding and data integrity checks.
 */

import { Route, Player, RoutePoint, FieldPosition, Play } from '../types';

/**
 * Type guard for FieldPosition
 */
export function isValidFieldPosition(pos: unknown): pos is FieldPosition {
  if (!pos || typeof pos !== 'object') return false;
  const p = pos as Partial<FieldPosition>;
  return (
    typeof p.fieldX === 'number' &&
    typeof p.fieldY === 'number' &&
    !isNaN(p.fieldX) &&
    !isNaN(p.fieldY)
  );
}

/**
 * Type guard for RoutePoint
 */
export function isValidRoutePoint(point: unknown): point is RoutePoint {
  if (!point || typeof point !== 'object') return false;
  const p = point as Partial<RoutePoint>;
  return (
    typeof p.id === 'string' &&
    typeof p.relX === 'number' &&
    typeof p.relY === 'number' &&
    !isNaN(p.relX) &&
    !isNaN(p.relY)
  );
}

/**
 * Type guard for Route
 */
export function isValidRoute(route: unknown): route is Route {
  if (!route || typeof route !== 'object') return false;
  const r = route as Partial<Route>;

  return (
    typeof r.id === 'string' &&
    typeof r.playerId === 'string' &&
    Array.isArray(r.points) &&
    r.points.every(isValidRoutePoint)
  );
}

/**
 * Type guard for Player
 */
export function isValidPlayer(player: unknown): player is Player {
  if (!player || typeof player !== 'object') return false;
  const p = player as Partial<Player>;

  return (
    typeof p.id === 'string' &&
    typeof p.label === 'string' &&
    (p.side === 'offense' || p.side === 'defense') &&
    typeof p.position === 'object' &&
    isValidFieldPosition(p.position)
  );
}

/**
 * Type guard for Play
 */
export function isValidPlay(play: unknown): play is Play {
  if (!play || typeof play !== 'object') return false;
  const p = play as Partial<Play>;

  return (
    typeof p.id === 'string' &&
    typeof p.name === 'string' &&
    typeof p.formationId === 'string' &&
    Array.isArray(p.players) &&
    p.players.every(isValidPlayer) &&
    Array.isArray(p.routes) &&
    p.routes.every(isValidRoute) &&
    typeof p.yardLine === 'number'
  );
}

/**
 * Validates an array contains only valid items
 */
export function isValidArray<T>(
  arr: unknown,
  validator: (item: unknown) => item is T
): arr is T[] {
  return Array.isArray(arr) && arr.every(validator);
}

/**
 * Safe accessor that returns null if validation fails
 */
export function safeGet<T>(
  value: unknown,
  validator: (val: unknown) => val is T
): T | null {
  return validator(value) ? value : null;
}
