import React, { useState, useCallback } from 'react';
import { Group, Line, Circle } from 'react-konva';
import { KonvaEventObject } from 'konva/lib/Node';
import { Route, RoutePoint } from '../../types/index';
import { usePlaybookView } from '../../contexts/PlaybookViewContext';
import { usePlaybookData } from '../../contexts/PlaybookDataContext';

interface EditableRouteProps {
  route: Route;
}

export const EditableRoute: React.FC<EditableRouteProps> = ({ route }) => {
  const { selectedRouteId, interactionMode } = usePlaybookView();
  const { dispatch, activePlay } = usePlaybookData();
  const [draggingPointId, setDraggingPointId] = useState<string | null>(null);
  
  const isSelected = selectedRouteId === route.id;
  const isEditMode = interactionMode === 'select' && isSelected;

  // Fix: using relX and relY
  const flatPoints = route.points.flatMap(p => [p.relX, p.relY]);

  const handleDragMove = useCallback((e: KonvaEventObject<DragEvent>, pointId: string) => {
    if (!activePlay) return;
    const node = e.target;
    // Fix: update relX and relY
    const updatedPoints = route.points.map(p => 
      p.id === pointId ? { ...p, relX: node.x(), relY: node.y() } : p
    );

    dispatch({
      type: 'UPDATE_ROUTE',
      payload: { playId: activePlay.id, route: { ...route, points: updatedPoints } }
    });
  }, [route, dispatch, activePlay]);

  const handlePointDelete = useCallback((pointId: string) => {
    if (!activePlay || route.points.length <= 2) return;
    const updatedPoints = route.points.filter(p => p.id !== pointId);
    dispatch({
      type: 'UPDATE_ROUTE',
      payload: { playId: activePlay.id, route: { ...route, points: updatedPoints } }
    });
  }, [route, dispatch, activePlay]);

  if (!isEditMode) {
    return (
      <Line
        points={flatPoints}
        stroke={isSelected ? "#22D3EE" : "#ffeb3b"}
        strokeWidth={isSelected ? 4 : 3}
        lineCap="round"
        lineJoin="round"
        tension={0.2}
        listening={false}
      />
    );
  }

  return (
    <Group>
      <Line
        points={flatPoints}
        stroke="#22D3EE"
        strokeWidth={4}
        lineCap="round"
        lineJoin="round"
        tension={0.2}
        shadowColor="#22D3EE"
        shadowBlur={10}
        shadowOpacity={0.5}
        listening={false}
      />

      {route.points.map((point, index) => {
        const isFirst = index === 0;
        const isLast = index === route.points.length - 1;
        const isDragging = draggingPointId === point.id;

        return (
          <Circle
            key={point.id}
            x={point.relX}
            y={point.relY}
            radius={isDragging ? 12 : isFirst || isLast ? 10 : 8}
            fill={isFirst ? "#22D3EE" : isLast ? "#10B981" : "#ffffff"}
            stroke={isDragging ? "#ffffff" : "#22D3EE"}
            strokeWidth={isDragging ? 3 : 2}
            draggable={!isFirst}
            onDragStart={() => setDraggingPointId(point.id)}
            onDragMove={(e) => handleDragMove(e, point.id)}
            onDragEnd={() => setDraggingPointId(null)}
            onContextMenu={(e) => {
              e.evt.preventDefault();
              if (!isFirst) handlePointDelete(point.id);
            }}
            onMouseEnter={(e) => {
              const container = e.target.getStage()?.container();
              if (container) container.style.cursor = isFirst ? 'not-allowed' : 'grab';
            }}
            onMouseLeave={(e) => {
              const container = e.target.getStage()?.container();
              if (container) container.style.cursor = 'default';
            }}
          />
        );
      })}
    </Group>
  );
};