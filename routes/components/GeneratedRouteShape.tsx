
import React, { useMemo } from "react";
import { Line, Group } from "react-konva";
import { Route } from "../../types";
import { usePlaybookView } from "../../contexts/PlaybookViewContext";
import { usePlaybookData } from "../../contexts/PlaybookDataContext";
import { CoordinateConverter } from "../../utils/CoordinateConverter";

type Props = {
  route: Route;
};

export const GeneratedRouteShape: React.FC<Props> = React.memo(({ route }) => {
  const { selectedRouteId, interactionMode, setSelectedRouteId } = usePlaybookView();
  const { activePlay } = usePlaybookData();
  const isSelected = selectedRouteId === route.id;

  const player = useMemo(() => 
    activePlay?.players.find(p => p.id === route.playerId),
    [activePlay, route.playerId]
  );

  const flatPoints = useMemo(() => {
    if (!player || !player.position) return [];
    
    // DUMB PROJECTION: All logic maps from Yards to Screen Pixels
    return route.points.flatMap(p => {
      const screenPos = CoordinateConverter.fieldToScreen(
        player.position.fieldX + p.relX,
        player.position.fieldY + p.relY
      );
      return [screenPos.x, screenPos.y];
    });
  }, [player, route.points]);

  if (flatPoints.length < 4) return null;

  return (
    <Group>
      {/* Selection Hit Area */}
      <Line
        points={flatPoints}
        stroke="transparent"
        strokeWidth={24}
        onClick={(e) => {
          if (interactionMode === 'select') {
            setSelectedRouteId(route.id);
            e.cancelBubble = true;
          }
        }}
        onMouseEnter={(e) => {
           const stage = e.target.getStage();
           if (stage && interactionMode === 'select') stage.container().style.cursor = 'pointer';
        }}
        onMouseLeave={(e) => {
           const stage = e.target.getStage();
           if (stage) stage.container().style.cursor = 'default';
        }}
      />
      
      {/* Visible Route Line */}
      <Line
        points={flatPoints}
        stroke={isSelected ? "#22D3EE" : "#FACC15"}
        strokeWidth={isSelected ? 4 : 3}
        lineCap="round"
        lineJoin="round"
        tension={0.2}
        listening={false}
        shadowBlur={isSelected ? 8 : 0}
        shadowColor="#22D3EE"
      />
    </Group>
  );
});
