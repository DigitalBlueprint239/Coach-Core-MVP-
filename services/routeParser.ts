
import { Position, Route } from '../types';

export const normalizePosition = (position: Position, fieldWidth: number, fieldHeight: number): Position => {
  return {
    x: position.x / fieldWidth,
    y: position.y / fieldHeight
  };
};

export const calculateRoutePath = (route: Route, fieldWidth: number, fieldHeight: number): Position[] => {
  // Stub: Simply maps points to field dimensions for now. 
  // Future: Bezier curve interpolation logic.
  // Fix: RoutePoint uses relX and relY, not position.x/y
  return route.points.map(p => ({
    x: p.relX * fieldWidth, // Assuming point.relX is normalized or relative
    y: p.relY * fieldHeight
  }));
};