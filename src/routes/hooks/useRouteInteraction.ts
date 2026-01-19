
import { useState, useCallback } from "react";
import { Route, RoutePoint } from "../../types";
import { InteractionMode } from "../../contexts/PlaybookViewContext";
import { CoordinateConverter } from "../../utils/CoordinateConverter";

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
  const [playerStartPos, setPlayerStartPos] = useState({ x: 0, y: 0 });

  const startRouteForPlayer = useCallback((playerId: string, playerX: number, playerY: number) => {
    if (interactionMode !== 'route') return;
    
    setActivePlayerId(playerId);
    setPlayerStartPos({ x: playerX, y: playerY });
    
    const startPoint: RoutePoint = {
      id: "p0",
      relX: 0,
      relY: 0,
    };
    
    setPoints([startPoint]);
  }, [interactionMode]);

  const addPoint = useCallback((logicalCanvasX: number, logicalCanvasY: number) => {
    if (interactionMode !== 'route' || !activePlayerId) return;

    // Convert screen pointer back to field space
    const currentField = CoordinateConverter.screenToField(logicalCanvasX, logicalCanvasY);
    const startField = CoordinateConverter.screenToField(playerStartPos.x, playerStartPos.y);

    const relX = currentField.fieldX - startField.fieldX;
    const relY = currentField.fieldY - startField.fieldY;

    const newPoint: RoutePoint = {
      id: `p${points.length}`,
      relX,
      relY,
    };

    setPoints((prev) => [...prev, newPoint]);
  }, [interactionMode, activePlayerId, playerStartPos, points.length]);

  const completeRoute = useCallback(() => {
    if (interactionMode !== 'route' || !activePlayerId || points.length < 2) {
      cancelRoute();
      return;
    }

    const route: Route = {
      id: `route-${activePlayerId}-${Date.now()}`,
      playerId: activePlayerId,
      points: [...points],
    };
    
    onRouteComplete(route);
    cancelRoute();
  }, [interactionMode, activePlayerId, points, onRouteComplete]);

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
