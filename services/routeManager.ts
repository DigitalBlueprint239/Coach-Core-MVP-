import { Play, Player, Route, FieldPosition, Position } from "../types";
// Fix: Use CoordinateConverter instead of missing fieldCoordinates module
import { CoordinateConverter } from "../utils/CoordinateConverter";

export function addRouteToPlay(play: Play, route: Route): Play {
  const otherRoutes = play.routes.filter(r => r.playerId !== route.playerId);
  return {
    ...play,
    routes: [...otherRoutes, route],
  };
}

export function updateRouteInPlay(play: Play, route: Route): Play {
  return {
    ...play,
    routes: play.routes.map((r) => (r.id === route.id ? route : r)),
  };
}

export function removeRoutesForPlayer(play: Play, playerId: string): Play {
  return {
    ...play,
    routes: play.routes.filter(r => r.playerId !== playerId)
  };
}

/**
 * Moves players and updates their position.
 * Since routes are stored with relative coordinates (relX, relY),
 * they effectively move with the player without needing point updates.
 */
export function movePlayersInPlay(
  play: Play,
  moves: Array<{ playerId: string; newPosition: Position }>
): Play {
  const updatedPlayers = play.players.map(p => {
    const move = moves.find(m => m.playerId === p.id);
    if (!move) return p;

    // Fix: Convert logical canvas pixels to FieldPosition (yards) using CoordinateConverter
    const fieldPos = CoordinateConverter.screenToField(move.newPosition.x, move.newPosition.y);
    
    return {
      ...p,
      position: fieldPos
    } as Player;
  });

  return {
    ...play,
    players: updatedPlayers
  };
}