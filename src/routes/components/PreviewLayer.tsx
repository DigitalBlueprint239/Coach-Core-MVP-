import React from 'react';
import { Group, Line, Circle } from 'react-konva';
import { usePlaybookView } from '../../contexts/PlaybookViewContext';
import { fieldToScreen } from '../../utils/CoordinateConverter';

const drawArrowHead = (pPrev: {x: number, y: number}, pEnd: {x: number, y: number}) => {
  const angle = Math.atan2(pEnd.y - pPrev.y, pEnd.x - pPrev.x);
  const size = 10;
  return [
    pEnd.x - size * Math.cos(angle - Math.PI / 6),
    pEnd.y - size * Math.sin(angle - Math.PI / 6),
    pEnd.x,
    pEnd.y,
    pEnd.x - size * Math.cos(angle + Math.PI / 6),
    pEnd.y - size * Math.sin(angle + Math.PI / 6)
  ];
};

export const PreviewLayer: React.FC = () => {
  const { previewRoute } = usePlaybookView();

  if (!previewRoute || !previewRoute.points || previewRoute.points.length < 2) return null;

  // Fix: RoutePoint relX/relY converted to screen pixels for rendering
  const screenPoints = previewRoute.points.map(p => fieldToScreen(p.relX, p.relY));
  const flatPoints = screenPoints.flatMap(p => [p.x, p.y]);
  
  const lastIdx = screenPoints.length - 1;
  const pEnd = screenPoints[lastIdx];
  const pPrev = screenPoints[lastIdx - 1];
  const color = previewRoute.color || '#22D3EE';
  const arrowPoints = drawArrowHead(pPrev, pEnd);

  return (
    <Group opacity={0.6}>
      <Line
        points={flatPoints}
        stroke={color}
        strokeWidth={3}
        dash={[8, 4]}
        lineCap="round"
        lineJoin="round"
        tension={0.2}
        listening={false}
      />
      <Line
        points={arrowPoints}
        stroke={color}
        strokeWidth={3}
        lineCap="round"
        lineJoin="round"
        listening={false}
      />
      <Circle
        x={pEnd.x}
        y={pEnd.y}
        radius={4}
        fill={color}
        listening={false}
      />
    </Group>
  );
};