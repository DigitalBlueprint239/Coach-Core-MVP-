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
  return route.points.map(p => ({
    x: p.position.x * fieldWidth, // Assuming point.position is normalized 0-1
    y: p.position.y * fieldHeight
  }));
};