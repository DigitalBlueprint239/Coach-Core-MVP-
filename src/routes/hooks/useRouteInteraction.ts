import { useState } from "react";
import { Route, RoutePoint } from "../../types";
import { InteractionMode } from "../../contexts/PlaybookViewContext";

type UseRouteInteractionParams = {
  interactionMode: InteractionMode;
  onRouteComplete: (route: Route) => void;
};

export function useRouteInteraction({
  interactionMode,
  onRouteComplete,
}: UseRouteInteractionParams) {
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null);
  const [points, setPoints] = useState<RoutePoint[]>([]);

  // Called when clicking a player in 'drawRoute' mode
  const startRouteForPlayer = (playerId: string, startX: number, startY: number) => {
    if (interactionMode !== 'drawRoute') return;
    
    setActivePlayerId(playerId);
    // Anchor the first point exactly to the player's start position
    setPoints([
      {
        id: "p0",
        position: { x: startX, y: startY },
      },
    ]);
  };

  // Called when clicking the field
  const addPoint = (x: number, y: number) => {
    if (interactionMode !== 'drawRoute') return;
    if (!activePlayerId) return;

    setPoints((prev) => [
      ...prev,
      {
        id: `p${prev.length}`,
        position: { x, y },
      },
    ]);
  };

  const completeRoute = () => {
    if (interactionMode !== 'drawRoute') return;
    
    // Need at least start point + 1 destination
    if (!activePlayerId || points.length < 2) {
      cancelRoute();
      return;
    }

    const route: Route = {
      id: `route-${activePlayerId}-${Date.now()}`,
      playerId: activePlayerId,
      points,
    };
    
    onRouteComplete(route);
    cancelRoute();
  };

  const cancelRoute = () => {
    setActivePlayerId(null);
    setPoints([]);
  };

  return {
    activePlayerId,
    points,
    startRouteForPlayer,
    addPoint,
    completeRoute,
    cancelRoute
  };
}