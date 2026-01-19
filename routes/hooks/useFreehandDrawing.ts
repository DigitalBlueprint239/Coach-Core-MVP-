import { useState, useCallback, useRef, useEffect } from 'react';
import { Position } from '../../types/index';
import { Route, RoutePoint } from '../../types/index';
import { DrawingConfig } from '../../types/drawing';
import { simplifyPath, smoothPath, shouldAddPoint, pathToRoutePoints } from '../utils/pathUtils';

const DEFAULT_CONFIG: DrawingConfig = {
  minPointDistance: 5,
  throttleMs: 12, // Faster sampling for smoother curves
  simplificationTolerance: 2,
  smoothingTension: 0.5,
  smoothingSegments: 8,
  drawingStrokeWidth: 3,
  finalStrokeWidth: 3,
  drawingOpacity: 0.8
};

// Field Constants for snapping
const PIXELS_PER_YARD = 1000 / 53.33;
const SNAP_THRESHOLD_PX = 10; 

interface UseFreehandDrawingParams {
  isActive: boolean;
  selectedPlayerId: string | null;
  playerPosition: Position | null;
  onRouteComplete: (route: Route) => void;
  config?: Partial<DrawingConfig>;
}

export function useFreehandDrawing({
  isActive,
  selectedPlayerId,
  playerPosition,
  onRouteComplete,
  config: configOverrides
}: UseFreehandDrawingParams) {
  const config = { ...DEFAULT_CONFIG, ...configOverrides };
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [rawPoints, setRawPoints] = useState<Position[]>([]);
  const [displayPoints, setDisplayPoints] = useState<Position[]>([]);
  
  const lastPointTimeRef = useRef<number>(0);
  const lastPointRef = useRef<Position | null>(null);

  const getSnappedPosition = useCallback((pos: Position): Position => {
    const yardX = pos.x / PIXELS_PER_YARD;
    const yardY = pos.y / PIXELS_PER_YARD;

    // Snap Y to whole yard lines
    const nearestYardY = Math.round(yardY);
    const snapDiffY = Math.abs(yardY - nearestYardY) * PIXELS_PER_YARD;

    let finalY = pos.y;
    if (snapDiffY < SNAP_THRESHOLD_PX) {
      finalY = nearestYardY * PIXELS_PER_YARD;
    }

    return { x: pos.x, y: finalY };
  }, []);

  const startDrawing = useCallback((startPos: Position) => {
    if (!isActive || !selectedPlayerId || !playerPosition) return;
    
    setIsDrawing(true);
    const snappedStart = getSnappedPosition(startPos);
    setRawPoints([playerPosition, snappedStart]);
    setDisplayPoints([playerPosition, snappedStart]);
    lastPointRef.current = snappedStart;
    lastPointTimeRef.current = performance.now();
  }, [isActive, selectedPlayerId, playerPosition, getSnappedPosition]);

  const addPoint = useCallback((point: Position) => {
    if (!isDrawing) return;
    
    const now = performance.now();
    const timeSinceLastPoint = now - lastPointTimeRef.current;
    
    if (timeSinceLastPoint < config.throttleMs) return;
    
    const snappedPoint = getSnappedPosition(point);
    if (!shouldAddPoint(snappedPoint, lastPointRef.current, config.minPointDistance)) return;
    
    lastPointTimeRef.current = now;
    lastPointRef.current = snappedPoint;
    
    setRawPoints(prev => [...prev, snappedPoint]);
    setDisplayPoints(prev => {
      const newPoints = [...prev, snappedPoint];
      // Adaptive simplification during drawing for performance
      return simplifyPath(newPoints, config.simplificationTolerance * 1.2);
    });
  }, [isDrawing, config, getSnappedPosition]);

  const finishDrawing = useCallback(() => {
    if (!isDrawing || !selectedPlayerId || rawPoints.length < 2) {
      resetState();
      return;
    }

    // Final high-quality path calculation
    const simplified = simplifyPath(rawPoints, config.simplificationTolerance);
    const finalPoints = simplified.length >= 3 
      ? smoothPath(simplified, config.smoothingTension, config.smoothingSegments)
      : simplified;

    // Fix: Removed 'metadata' property because it is not defined in the Route type in types/index.ts
    const route: Route = {
      id: `route-${selectedPlayerId}-${Date.now()}`,
      playerId: selectedPlayerId,
      points: pathToRoutePoints(finalPoints)
    };

    onRouteComplete(route);
    resetState();
  }, [isDrawing, selectedPlayerId, rawPoints, config, onRouteComplete]);

  const resetState = useCallback(() => {
    setIsDrawing(false);
    setRawPoints([]);
    setDisplayPoints([]);
    lastPointRef.current = null;
    lastPointTimeRef.current = 0;
  }, []);

  useEffect(() => {
    if (!isActive && isDrawing) resetState();
  }, [isActive, isDrawing, resetState]);

  return {
    isDrawing,
    displayPoints,
    config,
    startDrawing,
    addPoint,
    finishDrawing,
    cancelDrawing: resetState
  };
}