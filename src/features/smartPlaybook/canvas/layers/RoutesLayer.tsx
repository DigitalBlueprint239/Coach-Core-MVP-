import React from 'react';
import { Shape, Group } from 'react-konva';
import Konva from 'konva';
import { Route, RoutePoint, Player } from '../../../../types';
import { COLORS } from '../../../../theme/colors';
import { CoordinateConverter } from '../../../../utils/CoordinateConverter';
import { usePlaybookView } from '../../../../contexts/PlaybookViewContext';
import { EditableRoute } from '../../../../components/routes/EditableRoute';

interface RoutesLayerProps {
  routes: Route[];
  players: Player[];
  selectedRouteId: string | null;
  onRouteUpdate: (routeId: string, points: RoutePoint[]) => void;
  onRouteSelect: (routeId: string) => void;
}

export const RoutesLayer: React.FC<RoutesLayerProps> = ({
  routes, players, selectedRouteId, onRouteUpdate, onRouteSelect,
}) => {
  const { isChalkMode } = usePlaybookView();

  const drawArrowHead = (ctx: Konva.Context, pPrev: {x: number, y: number}, pEnd: {x: number, y: number}, color: string, width: number) => {
    const angle = Math.atan2(pEnd.y - pPrev.y, pEnd.x - pPrev.x);
    const arrowSize = width * 2.5;
    ctx.beginPath();
    ctx.moveTo(pEnd.x, pEnd.y);
    ctx.lineTo(pEnd.x - arrowSize * Math.cos(angle - Math.PI/6), pEnd.y - arrowSize * Math.sin(angle - Math.PI/6));
    ctx.lineTo(pEnd.x - arrowSize * Math.cos(angle + Math.PI/6), pEnd.y - arrowSize * Math.sin(angle + Math.PI/6));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };

  /** Applies non-destructive visual wobble to points for hand-drawn look */
  const jitter = (val: number, idx: number) => {
    if (!isChalkMode) return val;
    return val + Math.sin(idx * 1.5) * 1.5;
  };

  return (
    <Group>
      {routes.map((route) => {
        if (route.points.length < 2) return null;
        const player = players.find(p => p.id === route.playerId);
        if (!player) return null;

        const isSelected = route.id === selectedRouteId;
        const color = route.color || COLORS.accent.primary;
        const strokeWidth = isSelected ? 5 : 3.5;

        const getScreenPos = (p: RoutePoint, idx: number) => {
          const raw = CoordinateConverter.fieldToScreen(
            player.position.fieldX + p.relX, 
            player.position.fieldY + p.relY
          );
          return { x: jitter(raw.x, idx), y: jitter(raw.y, idx) };
        };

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
                const start = getScreenPos(route.points[0], 0);
                ctx.beginPath();
                ctx.moveTo(start.x, start.y);
                
                for (let i = 1; i < route.points.length; i++) {
                  const p = getScreenPos(route.points[i], i);
                  ctx.lineTo(p.x, p.y);
                }
                
                ctx.strokeStyle = color;
                ctx.lineWidth = strokeWidth;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                
                if (isChalkMode) {
                  ctx.setLineDash([1, jitter(2, 5)]); // Chalk grain effect
                }
                
                ctx.stroke();

                const lastIdx = route.points.length - 1;
                const pEnd = getScreenPos(route.points[lastIdx], lastIdx);
                const pPrev = getScreenPos(route.points[lastIdx - 1], lastIdx - 1);
                drawArrowHead(ctx, pPrev, pEnd, color, strokeWidth);
              }}
              strokeWidth={20}
              hitStrokeWidth={20}
              shadowColor={color}
              shadowBlur={isSelected ? 12 : (isChalkMode ? 0 : 4)}
              shadowOpacity={0.4}
            />
          </Group>
        );
      })}
    </Group>
  );
};