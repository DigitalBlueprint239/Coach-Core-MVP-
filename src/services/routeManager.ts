import { Play, PlayerId, FieldPosition, Route } from "../types";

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

export function removeRoutesForPlayer(play: Play, playerId: PlayerId): Play {
  return {
    ...play,
    routes: play.routes.filter(r => r.playerId !== playerId)
  };
}

/**
 * Moves players in Tactical Yard space (v8.0).
 */
export function movePlayersInPlay(
  play: Play,
  moves: Array<{ playerId: PlayerId; newFieldPosition: FieldPosition }>
): Play {
  const updatedPlayers = play.players.map(p => {
    const move = moves.find(m => m.playerId === p.id);
    if (move) {
      return { 
        ...p,
        fieldPosition: move.newFieldPosition
      };
    }
    return p;
  });

  return {
    ...play,
    players: updatedPlayers
  };
}