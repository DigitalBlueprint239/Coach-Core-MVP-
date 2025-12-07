import React from "react";
import { Line } from "react-konva";
import { Route } from "../../types";

type Props = {
  route: Route;
};

export const GeneratedRouteShape: React.FC<Props> = React.memo(({ route }) => {
  const flatPoints = route.points.flatMap((p) => [p.position.x, p.position.y]);
  if (flatPoints.length < 4) return null;
  return (
    <Line
      points={flatPoints}
      stroke="#ffeb3b"
      strokeWidth={3}
      lineCap="round"
      lineJoin="round"
      tension={0.2}
    />
  );
});