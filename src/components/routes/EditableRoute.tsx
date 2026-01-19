import React, { useCallback, useMemo, useState } from 'react';
import { Group, Circle, Line } from 'react-konva';
import Konva from 'konva';
import { Route, RoutePoint } from '../../types';
import { COLORS } from '../../theme';
import { usePlaybookData } from '../../contexts/PlaybookDataContext';
import { CoordinateConverter } from '../../utils/CoordinateConverter';

interface EditableRouteProps {
  route: Route;
  onUpdate?: (points: RoutePoint[]) => void;
}

export const EditableRoute: React.FC<EditableRouteProps> = ({ route, onUpdate }) => {
  const { activePlay, dispatch } = usePlaybookData();
  const [draggingPointId, setDraggingPointId] = useState<string | null>(null);

  const player = useMemo(() => activePlay?.players.find(p => p.id === route.playerId), [activePlay, route.playerId]);
  if (!player) return null;

  // Single source coordinates (Yards)
  const playerFieldX = player.position.fieldX;
  const playerFieldY = player.position.fieldY;

  const points = route.points;
  
  // Project relative yard offsets to absolute screen pixels
  const flatPoints = useMemo(() => points.flatMap(p => {
    const screen = CoordinateConverter.fieldToScreen(playerFieldX + p.relX, playerFieldY + p.relY);
    return [screen.x, screen.y];
  }), [points, playerFieldX, playerFieldY]);
  
  const handlePointDrag = useCallback((index: number, e: Konva.KonvaEventObject<DragEvent>) => {
    const node = e.target;
    // Map screen pixel location of point back to yards
    const fieldPos = CoordinateConverter.screenToField(node.x(), node.y());
    
    // Calculate new relative yard offset from player anchor
    const relX = fieldPos.fieldX - playerFieldX;
    const relY = fieldPos.fieldY - playerFieldY;
    
    const newPoints = points.map((p, i) => {
        if (i === index) {
            return { ...p, relX, relY };
        }
        return p;
    });
    
    if (onUpdate) {
        onUpdate(newPoints);
    } else if (activePlay) {
        dispatch({ 
            type: 'UPDATE_ROUTE', 
            payload: { playId: activePlay.id, route: { ...route, points: newPoints } } 
        });
    }
  }, [points, onUpdate, activePlay, dispatch, route, playerFieldX, playerFieldY]);

  return (
    <Group>
      <Line
        points={flatPoints}
        stroke={COLORS.routes.primary}
        strokeWidth={4}
        lineCap="round"
        lineJoin="round"
        shadowColor={COLORS.routes.primary}
        shadowBlur={15}
        shadowOpacity={0.6}
        tension={0.2}
        listening={false}
      />

      {points.map((p, i) => {
        const isStart = i === 0;
        const isDragging = draggingPointId === p.id;
        // Project tactical location to screen pixels for waypoint handles
        const screen = CoordinateConverter.fieldToScreen(playerFieldX + p.relX, playerFieldY + p.relY);
        
        return (
          <Group
            key={p.id}
            x={screen.x}
            y={screen.y}
            draggable={!isStart}
            onDragStart={() => setDraggingPointId(p.id)}
            onDragMove={(e) => handlePointDrag(i, e)}
            onDragEnd={() => setDraggingPointId(null)}
            onContextMenu={(e) => {
              e.evt.preventDefault();
              // Logic to handle point deletion (min 2 points)
            }}
          >
            <Circle radius={14} fill="transparent" />
            <Circle
              radius={isDragging ? 8 : (isStart ? 4 : 6)}
              fill={isStart ? COLORS.bg.primary : COLORS.routes.primary}
              stroke={isStart ? COLORS.routes.primary : '#FFFFFF'}
              strokeWidth={2}
            />
          </Group>
        );
      })}
    </Group>
  );
};
