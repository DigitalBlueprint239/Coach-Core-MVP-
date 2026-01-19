import { useState, useCallback } from "react";
import { Route, RoutePoint } from "../../types";
import { InteractionMode } from "../../contexts/PlaybookViewContext";
// Fix: Use CoordinateConverter instead of missing fieldCoordinates module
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
  const [playerStartYards, setPlayerStartYards] = useState({ x: 0, yOffset: 0 });

  const startRouteForPlayer = useCallback((playerId: string, playerX: number, playerY: number) => {
    if (interactionMode !== 'route') return;
    
    setActivePlayerId(playerId);
    setPlayerStartYards({ x: playerX, yOffset: playerY });
    setPoints([
      {
        id: "p0",
        relX: 0,
        relY: 0,
      } as any,
    ]);
  }, [interactionMode]);

  const addPoint = useCallback((logicalCanvasX: number, logicalCanvasY: number) => {
    if (interactionMode !== 'route' || !activePlayerId) return;

    // Fix: Convert clicked logical canvas pixels to Yards using CoordinateConverter
    const clickField = CoordinateConverter.screenToField(logicalCanvasX, logicalCanvasY);
    const startField = CoordinateConverter.screenToField(playerStartYards.x, playerStartYards.yOffset);

    // Calculate delta from player start in Yards
    const relX = clickField.fieldX - startField.fieldX;
    const relY = clickField.fieldY - startField.fieldY;

    setPoints((prev) => [
      ...prev,
      {
        id: `p${prev.length}`,
        relX,
        relY,
      } as any,
    ]);
  }, [interactionMode, activePlayerId, playerStartYards]);

  const completeRoute = useCallback(() => {
    if (interactionMode !== 'route' || !activePlayerId || points.length < 2) {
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