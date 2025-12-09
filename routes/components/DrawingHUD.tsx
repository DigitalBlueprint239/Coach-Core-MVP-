import React from "react";
import { Line, Circle } from "react-konva";
import { RoutePoint } from "../../types";

type Props = {
  points: RoutePoint[];
};

export const DrawingHUD: React.FC<Props> = React.memo(({ points }) => {
  if (points.length < 1) return null;
  const flatPoints = points.flatMap((p) => [p.position.x, p.position.y]);
  
  return (
    <>
      <Line
        points={flatPoints}
        stroke="#ffffff"
        strokeWidth={2}
        dash={[8, 8]}
        opacity={0.6}
      />
      {/* Show small dots at waypoints */}
      {points.map((p, i) => (
        <Circle 
            key={i} 
            x={p.position.x} 
            y={p.position.y} 
            radius={3} 
            fill="#ffffff" 
            opacity={0.8} 
        />
      ))}
    </>
  );
});