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
  const oldPlayer = play.players.find(p => p.id === playerId);
  if (!oldPlayer) return play;

  // Calculate movement delta
  const deltaX = newPosition.x - oldPlayer.position.x;
  const deltaY = newPosition.y - oldPlayer.position.y;

  // Update Player Position
  const updatedPlayers = play.players.map((p) =>
    p.id === playerId ? { ...p, position: newPosition } : p
  );

  // Smart feature: Move the attached route along with the player
  const updatedRoutes = play.routes.map((r) => {
    if (r.playerId === playerId) {
      return {
        ...r,
        points: r.points.map((pt) => ({
          ...pt,
          position: {
            x: pt.position.x + deltaX,
            y: pt.position.y + deltaY
          }
        }))
      };
    }
    return r;
  });

  return {
    ...play,
    players: updatedPlayers,
    routes: updatedRoutes,
  };
}