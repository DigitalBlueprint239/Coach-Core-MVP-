import React from "react";
import { Line, Circle } from "react-konva";
import { RoutePoint } from "../../types";

type Props = {
  points: RoutePoint[];
};

export const DrawingHUD: React.FC<Props> = React.memo(({ points }) => {
  if (points.length < 1) return null;
  // Fix: using relX and relY
  const flatPoints = points.flatMap((p) => [p.relX, p.relY]);
  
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
            x={p.relX} 
            y={p.relY} 
            radius={3} 
            fill="#ffffff" 
            opacity={0.8} 
        />
      ))}
    </>
  );
});