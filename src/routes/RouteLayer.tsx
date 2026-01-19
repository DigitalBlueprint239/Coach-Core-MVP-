import React from "react";
import { Group, Rect } from "react-konva";
import { KonvaEventObject } from "konva/lib/Node";
import { Route, RoutePoint } from "../types";
import { GeneratedRouteShape } from "./components/GeneratedRouteShape";
import { DrawingHUD } from "./components/DrawingHUD";
import { usePlaybookView } from "../contexts/PlaybookViewContext";

type RouteLayerProps = {
  routes: Route[];
  activeRoutePoints: RoutePoint[];
  fieldSize: { width: number; height: number };
  onFieldClick: (x: number, y: number) => void;
  onFieldDblClick: () => void;
};

export const RouteLayer: React.FC<RouteLayerProps> = ({
  routes,
  activeRoutePoints,
  fieldSize,
  onFieldClick,
  onFieldDblClick
}) => {
  const { interactionMode } = usePlaybookView();

  const handleClick = (e: KonvaEventObject<MouseEvent>) => {
    // Only capture field clicks in drawRoute mode
    if (interactionMode !== 'drawRoute') return;

    const stage = e.target.getStage();
    const pointer = stage?.getPointerPosition();
    if (!pointer) return;

    onFieldClick(pointer.x, pointer.y);
  };

  return (
    <Group
      onClick={handleClick}
      onDblClick={onFieldDblClick}
    >
      {/* Transparent Rect to capture clicks on empty field areas */}
      {/* Only "listening" when in drawRoute mode to allow selection rectangle in future */}
      <Rect 
        width={fieldSize.width} 
        height={fieldSize.height} 
        fill="transparent" 
        listening={interactionMode === 'drawRoute'}
      />

      {routes.map((route) => (
        <GeneratedRouteShape key={route.id} route={route} />
      ))}
      
      <DrawingHUD points={activeRoutePoints} />
    </Group>
  );
};