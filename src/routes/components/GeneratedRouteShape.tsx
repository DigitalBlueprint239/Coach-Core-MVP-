import React from "react";
import { Line, Group, Circle } from "react-konva";
import { Route, Player } from "../../types";
import { fieldToScreen } from "../../utils/CoordinateConverter";

type Props = {
  route: Route;
  player: Player;
};

export const GeneratedRouteShape: React.FC<Props> = ({ route, player }) => {
  const points = route.points.flatMap(p => {
    // Fix: Access x/y on position instead of fieldX/fieldY
    const startX = player.fieldPosition?.fieldX ?? 0;
    const startY = player.fieldPosition?.fieldY ?? 0;
    
    const pos = fieldToScreen(
      startX + p.relX,
      startY + p.relY
    );
    return [pos.x, pos.y];
  });

  if (points.length < 4) return null;

  const lastX = points[points.length - 2];
  const lastY = points[points.length - 1];

  return (
    <Group>
      <Line
        points={points}
        stroke={route.color || "#FACC15"}
        strokeWidth={3}
        lineCap="round"
        lineJoin="round"
        tension={0.2}
      />
      <Circle
        x={lastX}
        y={lastY}
        radius={5}
        fill={route.color || "#FACC15"}
      />
    </Group>
  );
};