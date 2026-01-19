
import React from "react";
import { Group } from "react-konva";
import { Route, RoutePoint } from "../types/index";
import { GeneratedRouteShape } from "./components/GeneratedRouteShape";
import { EditableRoute } from "./components/EditableRoute";
import { DrawingLayer } from "./components/DrawingLayer";
import { usePlaybookView } from "../contexts/PlaybookViewContext";
import { useFreehandDrawing } from "./hooks/useFreehandDrawing";
import { usePlaybookData } from "../contexts/PlaybookDataContext";
import { CoordinateConverter } from "../utils/CoordinateConverter";

type RouteLayerProps = {
  routes: Route[];
  fieldSize: { width: number; height: number };
  activeRoutePoints?: RoutePoint[];
  onFieldClick?: (x: number, y: number) => void;
  onFieldDblClick?: () => void;
};

export const RouteLayer: React.FC<RouteLayerProps> = ({
  routes,
  fieldSize,
}) => {
  const { interactionMode, selectedPlayerId, selectedRouteId } = usePlaybookView();
  const { activePlay, dispatch } = usePlaybookData();
  
  const selectedPlayer = activePlay?.players.find(p => p.id === selectedPlayerId);
  
  // DUMB PROJECTION: Calculate screen position from Yard position only
  const playerScreenPosition = selectedPlayer 
    ? CoordinateConverter.fieldToScreen(selectedPlayer.position.fieldX, selectedPlayer.position.fieldY)
    : null;

  const {
    isDrawing,
    displayPoints,
    config,
    startDrawing,
    addPoint,
    finishDrawing
  } = useFreehandDrawing({
    isActive: interactionMode === 'route',
    selectedPlayerId,
    playerPosition: playerScreenPosition,
    onRouteComplete: (route) => {
      if (activePlay) {
        dispatch({ type: 'ADD_ROUTE', payload: { playId: activePlay.id, route } });
      }
    }
  });

  return (
    <Group>
      {routes.map((route) => {
        if (selectedRouteId === route.id) {
          return <EditableRoute key={route.id} route={route} />;
        }
        return <GeneratedRouteShape key={route.id} route={route} />;
      })}

      <DrawingLayer
        isActive={interactionMode === 'route' && !!selectedPlayerId}
        isDrawing={isDrawing}
        displayPoints={displayPoints}
        fieldSize={fieldSize}
        config={config}
        onDrawStart={startDrawing}
        onDrawMove={addPoint}
        onDrawEnd={finishDrawing}
      />
    </Group>
  );
};
