import React from "react";
import { Group, Rect } from "react-konva";
import { Route, RoutePoint } from "../types";
import { GeneratedRouteShape } from "./components/GeneratedRouteShape";
import { DrawingHUD } from "./components/DrawingHUD";
import { EditableRoute } from "../components/routes/EditableRoute";
import { usePlaybookView } from "../contexts/PlaybookViewContext";
import { usePlaybookData } from "../contexts/PlaybookDataContext";
import { useFreehandDrawing } from "./hooks/useFreehandDrawing";

type RouteLayerProps = {
  routes: Route[];
  activeRoutePoints: RoutePoint[]; // No longer used as drawing state is internal to hook
  fieldSize: { width: number; height: number };
  onFieldClick: (x: number, y: number) => void;
  onFieldDblClick: () => void;
};

export const RouteLayer: React.FC<RouteLayerProps> = ({
  routes,
  fieldSize,
}) => {
  const { interactionMode, selectedRouteId, selectedPlayerId } = usePlaybookView();
  const { activePlay, dispatch } = usePlaybookData();

  const selectedPlayer = activePlay?.players.find(p => p.id === selectedPlayerId) || null;

  const handleRouteComplete = (route: Route) => {
    if (!activePlay) return;
    dispatch({ type: 'ADD_ROUTE', payload: { playId: activePlay.id, route } });
  };

  const {
    isDrawing,
    displayPoints,
    startDrawing,
    addPoint,
    finishDrawing
  } = useFreehandDrawing({
    isActive: interactionMode === 'route',
    selectedPlayer,
    onRouteComplete: handleRouteComplete
  });

  const handleMouseDown = (e: any) => {
    if (interactionMode !== 'route') return;
    const pos = e.target.getStage().getPointerPosition();
    if (pos) startDrawing();
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing) return;
    const pos = e.target.getStage().getPointerPosition();
    if (pos) addPoint(pos.x, pos.y);
  };

  const handleRouteUpdate = (routeId: string, points: RoutePoint[]) => {
    if (!activePlay) return;
    const route = activePlay.routes.find(r => r.id === routeId);
    if (route) {
        dispatch({
            type: 'UPDATE_ROUTE',
            payload: { playId: activePlay.id, route: { ...route, points } }
        });
    }
  };

  return (
    <Group
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={finishDrawing}
    >
      <Rect 
        width={fieldSize.width} 
        height={fieldSize.height} 
        fill="transparent" 
        listening={interactionMode === 'route'}
      />

      {routes.map((route) => {
        const player = activePlay?.players.find(p => p.id === route.playerId);
        if (!player) return null;

        if (selectedRouteId === route.id) {
            return (
                <EditableRoute 
                    key={route.id} 
                    route={route} 
                    onUpdate={(points) => handleRouteUpdate(route.id, points)} 
                />
            );
        }
        return <GeneratedRouteShape key={route.id} route={route} player={player} />;
      })}
      
      {/* Visual feedback while drawing */}
      <DrawingHUD points={displayPoints} playerId={selectedPlayerId} />
    </Group>
  );
};