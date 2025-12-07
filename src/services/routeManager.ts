import { Play, PlayerId, Position, Route } from "../types";

export function addRouteToPlay(play: Play, route: Route): Play {
  // Logic: For this MVP, a player can only have one active route.
  // Remove existing route for this player before adding the new one.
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

export function removeRoutesForPlayer(play: Play, playerId: PlayerId): Play {
  return {
    ...play,
    routes: play.routes.filter(r => r.playerId !== playerId)
  };
}

export function movePlayerInPlay(
  play: Play,
  playerId: PlayerId,
  newPosition: Position
): Play {
  // When a player moves, we might want to update the start point of their route?
  // For MVP, we'll leave the route anchored where it was drawn, or we could shift it.
  // We'll keep it simple: just move the player.
  return {
    ...play,
    players: play.players.map((p) =>
      p.id === playerId ? { ...p, position: newPosition } : p
    ),
  };
}