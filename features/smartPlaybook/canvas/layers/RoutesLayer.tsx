
import React from 'react';
import { Shape, Group } from 'react-konva';
import Konva from 'konva';
import { Route, RoutePoint, Player } from '../../../../types';
import { COLORS } from '../../../../theme/colors';
import { EditableRoute } from '../../../../components/routes/EditableRoute';

interface RoutesLayerProps {
  routes: Route[];
  players: Player[];
  selectedRouteId: string | null;
  onRouteUpdate: (routeId: string, points: RoutePoint[]) => void;
  onRouteSelect: (routeId: string) => void;
}

export const RoutesLayer: React.FC<RoutesLayerProps> = ({
  routes,
  players,
  selectedRouteId,
  onRouteUpdate,
  onRouteSelect,
}) => {
  const drawArrowHead = (ctx: Konva.Context, pPrev: {x: number, y: number}, pEnd: {x: number, y: number}, color: string) => {
    const angle = Math.atan2(pEnd.y - pPrev.y, pEnd.x - pPrev.x);
    const arrowSize = 10;
    ctx.beginPath();
    ctx.moveTo(pEnd.x, pEnd.y);
    ctx.lineTo(pEnd.x - arrowSize * Math.cos(angle - Math.PI/6), pEnd.y - arrowSize * Math.sin(angle - Math.PI/6));
    ctx.lineTo(pEnd.x - arrowSize * Math.cos(angle + Math.PI/6), pEnd.y - arrowSize * Math.sin(angle + Math.PI/6));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };

  return (
    <Group>
      {routes.map((route) => {
        if (route.points.length < 2) return null;
        
        const isSelected = route.id === selectedRouteId;
        const color = route.color || COLORS.accent.primary;

        if (isSelected) {
          return (
            <EditableRoute 
              key={route.id} 
              route={route} 
              onUpdate={(pts) => onRouteUpdate(route.id, pts)} 
            />
          );
        }

        return (
          <Group key={route.id} onClick={() => onRouteSelect(route.id)}>
            <Shape
              sceneFunc={(ctx, shape) => {
                ctx.beginPath();
                ctx.moveTo(route.points[0].position.x, route.points[0].position.y);
                for (let i = 1; i < route.points.length; i++) {
                  ctx.lineTo(route.points[i].position.x, route.points[i].position.y);
                }
                
                ctx.strokeStyle = color;
                ctx.lineWidth = 3;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.stroke();

                const pEnd = route.points[route.points.length - 1].position;
                const pPrev = route.points[route.points.length - 2].position;
                drawArrowHead(ctx, pPrev, pEnd, color);
              }}
              strokeWidth={20}
              hitStrokeWidth={20}
            />
          </Group>
        );
      })}
    </Group>
  );
};
