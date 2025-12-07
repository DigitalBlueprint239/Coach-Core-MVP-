import { Play, PlayerId, Position, Route } from "../types";

export function addRouteToPlay(play: Play, route: Route): Play {
  return {
    ...play,
    routes: [...play.routes, route],
  };
}

export function updateRouteInPlay(play: Play, route: Route): Play {
  return {
    ...play,
    routes: play.routes.map((r) => (r.id === route.id ? route : r)),
  };
}

export function movePlayerInPlay(
  play: Play,
  playerId: PlayerId,
  newPosition: Position
): Play {
  return {
    ...play,
    players: play.players.map((p) =>
      p.id === playerId ? { ...p, position: newPosition } : p
    ),
  };
}