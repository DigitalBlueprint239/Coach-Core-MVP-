import React from "react";
import { Line } from "react-konva";
import { RoutePoint } from "../../types";

type Props = {
  points: RoutePoint[];
};

export const DrawingHUD: React.FC<Props> = ({ points }) => {
  if (points.length < 2) return null;
  const flatPoints = points.flatMap((p) => [p.position.x, p.position.y]);
  return (
    <Line
      points={flatPoints}
      stroke="#ffffffaa"
      strokeWidth={2}
      dash={[6, 4]}
    />
  );
};