import React, { useCallback } from 'react';
import { Layer, Shape, Circle, Line, Group } from 'react-konva';
import Konva from 'konva';
import { Route, RoutePoint, Position } from '../../../types';

interface RoutesLayerProps {
  routes: Route[];
  selectedRouteId: string | null;
  onRouteUpdate: (routeId: string, points: RoutePoint[]) => void;
  onRouteSelect: (routeId: string) => void;
}

const HANDLE_COLORS = {
  ENDPOINT: '#FFD700', // Gold
  CONTROL: '#FFA500',  // Orange
  TANGENT: '#888888',
};

export const RoutesLayer: React.FC<RoutesLayerProps> = ({
  routes,
  selectedRouteId,
  onRouteUpdate,
  onRouteSelect,
}) => {
  // --- Helper: Draw Arrow Head ---
  const drawArrowHead = (ctx: Konva.Context, pPrev: Position, pEnd: Position, color: string) => {
    const angle = Math.atan2(pEnd.y - pPrev.y, pEnd.x - pPrev.x);
    const arrowSize = 12;
    
    ctx.beginPath();
    ctx.moveTo(pEnd.x, pEnd.y);
    ctx.lineTo(
      pEnd.x - arrowSize * Math.cos(angle - Math.PI / 6),
      pEnd.y - arrowSize * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      pEnd.x - arrowSize * Math.cos(angle + Math.PI / 6),
      pEnd.y - arrowSize * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };

  // --- Helper: Draw Velocity Markers ---
  const drawVelocityMarkers = (ctx: Konva.Context, points: Position[], color: string) => {
    // Only strictly applicable for Cubic Bezier (4 points)
    if (points.length !== 4) return;
    
    const [p0, p1, p2, p3] = points;
    
    // Sample along the curve (approx every 20%)
    for (let t = 0.2; t <= 0.8; t += 0.2) {
      const cx = 3 * (p1.x - p0.x);
      const bx = 3 * (p2.x - p1.x) - cx;
      const ax = p3.x - p0.x - cx - bx;

      const cy = 3 * (p1.y - p0.y);
      const by = 3 * (p2.y - p1.y) - cy;
      const ay = p3.y - p0.y - cy - by;

      const x = (ax * Math.pow(t, 3)) + (bx * Math.pow(t, 2)) + (cx * t) + p0.x;
      const y = (ay * Math.pow(t, 3)) + (by * Math.pow(t, 2)) + (cy * t) + p0.y;
      
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
  };

  const handleAnchorDrag = useCallback((
    routeId: string, 
    pointIndex: number, 
    newPos: Position,
    currentPoints: RoutePoint[]
  ) => {
    const newPoints = [...currentPoints];
    newPoints[pointIndex] = {
      ...newPoints[pointIndex],
      position: newPos
    };
    onRouteUpdate(routeId, newPoints);
  }, [onRouteUpdate]);

  return (
    <Layer>
      {routes.map((route) => {
        // We need at least 2 points to draw anything.
        if (!route.points || route.points.length < 2) return null;
        
        const isSelected = route.id === selectedRouteId;
        const color = route.color || '#22D3EE'; // Default Coach Core Brand Primary
        const positions = route.points.map(p => p.position);

        return (
          <Group 
            key={route.id}
            onClick={(e) => {
              e.cancelBubble = true;
              onRouteSelect(route.id);
            }}
            onTap={(e) => {
              e.cancelBubble = true;
              onRouteSelect(route.id);
            }}
          >
            {/* Hit Area (Invisible wide line for easier selection) */}
            <Shape
              sceneFunc={(ctx, shape) => {
                ctx.beginPath();
                ctx.moveTo(positions[0].x, positions[0].y);
                if (positions.length === 4) {
                  ctx.bezierCurveTo(
                    positions[1].x, positions[1].y,
                    positions[2].x, positions[2].y,
                    positions[3].x, positions[3].y
                  );
                } else {
                  // Fallback for non-cubic routes
                  for (let i = 1; i < positions.length; i++) {
                    ctx.lineTo(positions[i].x, positions[i].y);
                  }
                }
                ctx.fillStrokeShape(shape);
              }}
              stroke="transparent"
              strokeWidth={20}
            />

            {/* Visual Route Curve */}
            <Shape
              sceneFunc={(ctx, shape) => {
                ctx.beginPath();
                ctx.moveTo(positions[0].x, positions[0].y);
                
                if (positions.length === 4) {
                  // Cubic Bezier
                  ctx.bezierCurveTo(
                    positions[1].x, positions[1].y,
                    positions[2].x, positions[2].y,
                    positions[3].x, positions[3].y
                  );
                } else {
                  // Fallback Polyline
                  for (let i = 1; i < positions.length; i++) {
                    ctx.lineTo(positions[i].x, positions[i].y);
                  }
                }

                ctx.strokeStyle = color;
                ctx.lineWidth = isSelected ? 5 : 3;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.stroke();
                
                // Draw Decorations if we have enough points for orientation
                if (positions.length >= 2) {
                  // Arrow at the end
                  const pEnd = positions[positions.length - 1];
                  // Use control point for direction if bezier, else previous point
                  const pPrev = positions.length === 4 ? positions[2] : positions[positions.length - 2];
                  drawArrowHead(ctx, pPrev, pEnd, color);
                  
                  // Markers
                  if (positions.length === 4) {
                    drawVelocityMarkers(ctx, positions, color);
                  }
                }
              }}
              listening={false} // Let clicks pass to Group/HitArea
            />

            {/* Editing Controls (Selection State) */}
            {isSelected && positions.length === 4 && (
              <>
                {/* Tangent Lines */}
                <Line
                  points={[positions[0].x, positions[0].y, positions[1].x, positions[1].y]}
                  stroke={HANDLE_COLORS.TANGENT}
                  strokeWidth={1}
                  dash={[4, 4]}
                  opacity={0.5}
                  listening={false}
                />
                <Line
                  points={[positions[2].x, positions[2].y, positions[3].x, positions[3].y]}
                  stroke={HANDLE_COLORS.TANGENT}
                  strokeWidth={1}
                  dash={[4, 4]}
                  opacity={0.5}
                  listening={false}
                />

                {/* Handles */}
                {positions.map((pt, i) => {
                  const isEndpoint = i === 0 || i === 3;
                  return (
                    <Circle
                      key={`anchor-${i}`}
                      x={pt.x}
                      y={pt.y}
                      radius={isEndpoint ? 12 : 10}
                      fill={isEndpoint ? HANDLE_COLORS.ENDPOINT : HANDLE_COLORS.CONTROL}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                      draggable
                      onDragMove={(e) => {
                        handleAnchorDrag(
                          route.id, 
                          i, 
                          { x: e.target.x(), y: e.target.y() },
                          route.points
                        );
                      }}
                      onDragEnd={(e) => {
                        handleAnchorDrag(
                          route.id, 
                          i, 
                          { x: e.target.x(), y: e.target.y() },
                          route.points
                        );
                      }}
                      shadowBlur={4}
                      shadowColor="#000000"
                      shadowOpacity={0.3}
                      // Make hover clearer
                      onMouseEnter={(e) => {
                        const stage = e.target.getStage();
                        if (stage) stage.container().style.cursor = 'grab';
                        e.target.scale({ x: 1.2, y: 1.2 });
                      }}
                      onMouseLeave={(e) => {
                        const stage = e.target.getStage();
                        if (stage) stage.container().style.cursor = 'default';
                        e.target.scale({ x: 1, y: 1 });
                      }}
                    />
                  );
                })}
              </>
            )}
          </Group>
        );
      })}
    </Layer>
  );
};