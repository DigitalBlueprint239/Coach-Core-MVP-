import React from "react";
import { Line } from "react-konva";
import { Route } from "../../types";
import { usePlaybookView } from "../../contexts/PlaybookViewContext";

type Props = {
  route: Route;
};

export const GeneratedRouteShape: React.FC<Props> = React.memo(({ route }) => {
  const { selectedRouteId, interactionMode, setSelectedRouteId } = usePlaybookView();
  const isSelected = selectedRouteId === route.id;

  const flatPoints = route.points.flatMap((p) => [p.position.x, p.position.y]);
  if (flatPoints.length < 4) return null;

  return (
    <>
      {/* Hit area (invisible thicker line for easier selection) */}
      <Line
        points={flatPoints}
        stroke="transparent"
        strokeWidth={20}
        onMouseEnter={(e) => {
            if (interactionMode === 'select') {
                const container = e.target.getStage()?.container();
                if (container) container.style.cursor = 'pointer';
            }
        }}
        onMouseLeave={(e) => {
            const container = e.target.getStage()?.container();
            if (container) container.style.cursor = 'default';
        }}
        onClick={(e) => {
          if (interactionMode === 'select') {
            setSelectedRouteId(route.id);
            e.cancelBubble = true;
          }
        }}
      />
      
      {/* Visible Route Line */}
      <Line
        points={flatPoints}
        stroke={isSelected ? "#22D3EE" : "#ffeb3b"} // Brand Aqua if selected, else Yellow
        strokeWidth={isSelected ? 4 : 3}
        shadowColor="black"
        shadowBlur={isSelected ? 10 : 0}
        shadowOpacity={0.5}
        lineCap="round"
        lineJoin="round"
        tension={0.2}
        listening={false} // Let clicks pass to the hit area
      />
    </>
  );
});