import React, { useCallback } from 'react';
import { Group, Line, Circle, Rect } from 'react-konva';
import { KonvaEventObject } from 'konva/lib/Node';
import { Position } from '../../types/index';

interface DrawingLayerProps {
  isActive: boolean;
  isDrawing: boolean;
  displayPoints: Position[];
  fieldSize: { width: number; height: number };
  config: {
    drawingStrokeWidth: number;
    drawingOpacity: number;
  };
  onDrawStart: (pos: Position) => void;
  onDrawMove: (pos: Position) => void;
  onDrawEnd: () => void;
}

export const DrawingLayer: React.FC<DrawingLayerProps> = ({
  isActive,
  isDrawing,
  displayPoints,
  fieldSize,
  config,
  onDrawStart,
  onDrawMove,
  onDrawEnd
}) => {
  const getPointerPosition = useCallback((e: KonvaEventObject<MouseEvent | TouchEvent>): Position | null => {
    const stage = e.target.getStage();
    if (!stage) return null;
    const pos = stage.getPointerPosition();
    if (!pos) return null;
    
    // We need to account for the stage scale and position if necessary,
    // but Konva's relative layer coordinates are usually what's passed down.
    // Assuming this layer sits within the scaled Object Layer.
    return { x: pos.x, y: pos.y };
  }, []);

  const handlePointerDown = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (!isActive) return;
    const pos = getPointerPosition(e);
    if (pos) onDrawStart(pos);
  };

  const handlePointerMove = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (!isActive || !isDrawing) return;
    const pos = getPointerPosition(e);
    if (pos) onDrawMove(pos);
  };

  const handlePointerUp = () => {
    if (!isActive || !isDrawing) return;
    onDrawEnd();
  };

  const flatPoints = displayPoints.flatMap(p => [p.x, p.y]);

  return (
    <Group>
      <Rect
        width={fieldSize.width}
        height={fieldSize.height}
        fill="transparent"
        listening={isActive}
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
      />

      {isDrawing && flatPoints.length >= 4 && (
        <Line
          points={flatPoints}
          stroke="#22D3EE"
          strokeWidth={config.drawingStrokeWidth}
          opacity={config.drawingOpacity}
          lineCap="round"
          lineJoin="round"
          tension={0.3}
          listening={false}
          perfectDrawEnabled={false}
        />
      )}

      {isDrawing && displayPoints.length > 0 && (
        <Circle
          x={displayPoints[0].x}
          y={displayPoints[0].y}
          radius={6}
          fill="#22D3EE"
          opacity={0.8}
          listening={false}
        />
      )}
    </Group>
  );
};