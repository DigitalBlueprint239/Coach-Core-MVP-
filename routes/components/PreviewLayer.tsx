import React from 'react';
import { Group, Line, Circle } from 'react-konva';
import { usePreview } from '../../contexts/PreviewContext';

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
  const { previewRoute } = usePreview();

  if (!previewRoute || previewRoute.points.length < 2) return null;

  const points = previewRoute.points.flatMap(p => [p.position.x, p.position.y]);
  const lastIdx = previewRoute.points.length - 1;
  const pEnd = previewRoute.points[lastIdx].position;
  const pPrev = previewRoute.points[lastIdx - 1].position;
  const arrowPoints = drawArrowHead(pPrev, pEnd);

  return (
    <Group opacity={0.5}>
      <Line
        points={points}
        stroke={previewRoute.color || '#22D3EE'}
        strokeWidth={3}
        dash={[8, 4]}
        lineCap="round"
        lineJoin="round"
        tension={0.2}
        listening={false}
      />
      <Line
        points={arrowPoints}
        stroke={previewRoute.color || '#22D3EE'}
        strokeWidth={3}
        lineCap="round"
        lineJoin="round"
        listening={false}
      />
      <Circle
        x={pEnd.x}
        y={pEnd.y}
        radius={4}
        fill={previewRoute.color || '#22D3EE'}
        listening={false}
      />
    </Group>
  );
};
