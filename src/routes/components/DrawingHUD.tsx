import React from "react";
import { Line, Circle, Group } from "react-konva";
import { FieldPosition } from "../../types";
import { CoordinateConverter } from "../../utils/CoordinateConverter";

type Props = {
  points: FieldPosition[];
  playerId?: string | null;
};

/**
 * Visual feedback during route drawing.
 * Accepts points in absolute Tactical Yards and projects them to screen space.
 */
export const DrawingHUD: React.FC<Props> = React.memo(({ points, playerId }) => {
  if (points.length < 1 || !playerId) return null;
  
  // Project yard points to screen pixel points
  const flatPoints = points.flatMap((p) => {
    const screen = CoordinateConverter.fieldToScreen(p.fieldX, p.fieldY);
    return [screen.x, screen.y];
  });
  
  return (
    <Group listening={false}>
      <Line
        points={flatPoints}
        stroke="#FFFFFF"
        strokeWidth={2}
        dash={[8, 8]}
        opacity={0.6}
      />
      {points.map((p, idx) => {
        const screen = CoordinateConverter.fieldToScreen(p.fieldX, p.fieldY);
        return (
          <Circle 
              key={`${idx}-${p.fieldX}`} 
              x={screen.x} 
              y={screen.y} 
              radius={3} 
              fill="#FFFFFF" 
              opacity={0.8} 
          />
        );
      })}
    </Group>
  );
});