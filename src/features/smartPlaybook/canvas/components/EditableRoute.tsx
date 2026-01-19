
import React, { useCallback, useMemo } from 'react';
import { Group, Circle, Line } from 'react-konva';
import Konva from 'konva';
import { Route, RoutePoint, Player } from '../../../../types';
import { COLORS } from '../../../../theme';
import { usePlaybookData } from '../../../../contexts/PlaybookDataContext';
import { CoordinateConverter } from '../../../../utils/CoordinateConverter';

interface EditableRouteProps {
  route: Route;
  onUpdate: (points: RoutePoint[]) => void;
}

export const EditableRoute: React.FC<EditableRouteProps> = ({ route, onUpdate }) => {
  const { activePlay } = usePlaybookData();
  const player = useMemo(() => activePlay?.players.find(p => p.id === route.playerId), [activePlay, route.playerId]);
  
  if (!player) return null;

  const playerFieldX = player.fieldPosition?.fieldX ?? 0;
  const playerFieldY = player.fieldPosition?.fieldY ?? 0;

  const points = route.points;
  const flatPoints = useMemo(() => points.flatMap(p => {
    const pos = CoordinateConverter.fieldToScreen(playerFieldX + p.relX, playerFieldY + p.relY);
    return [pos.x, pos.y];
  }), [points, playerFieldX, playerFieldY]);
  
  const handlePointDrag = useCallback((index: number, e: Konva.KonvaEventObject<DragEvent>) => {
    const node = e.target;
    const fieldPos = CoordinateConverter.screenToField(node.x(), node.y());
    
    const relX = fieldPos.fieldX - playerFieldX;
    const relY = fieldPos.fieldY - playerFieldY;
    
    const newPoints = [...points];
    newPoints[index] = {
      ...newPoints[index],
      relX,
      relY
    };
    
    onUpdate(newPoints);
  }, [points, onUpdate, playerFieldX, playerFieldY]);

  return (
    <Group>
      <Line
        points={flatPoints}
        stroke={COLORS.routes.primary}
        strokeWidth={4}
        lineCap="round"
        lineJoin="round"
        shadowColor={COLORS.routes.primary}
        shadowBlur={10}
        shadowOpacity={0.6}
        tension={0} 
      />

      {points.map((p, i) => {
        const isStart = i === 0;
        const isEnd = i === points.length - 1;
        const pos = CoordinateConverter.fieldToScreen(playerFieldX + p.relX, playerFieldY + p.relY);
        
        return (
          <Group
            key={p.id}
            x={pos.x}
            y={pos.y}
            draggable={!isStart}
            onDragMove={(e) => handlePointDrag(i, e)}
            onMouseEnter={(e) => {
              const stage = e.target.getStage();
              if (stage) stage.container().style.cursor = isStart ? 'not-allowed' : 'move';
            }}
            onMouseLeave={(e) => {
              const stage = e.target.getStage();
              if (stage) stage.container().style.cursor = 'default';
            }}
          >
            <Circle
              radius={isStart ? 4 : 6}
              fill={COLORS.bg.primary}
              stroke={COLORS.routes.primary}
              strokeWidth={2}
              shadowColor="black"
              shadowBlur={4}
              shadowOpacity={0.5}
            />
            {isEnd && (
               <Circle radius={3} fill={COLORS.routes.primary} />
            )}
          </Group>
        );
      })}
    </Group>
  );
};
