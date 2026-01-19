import { useState, useCallback, useRef } from 'react';
import { Route, RoutePoint, FieldPosition, Player } from '../../types/index';
import { DrawingConfig } from '../../types/drawing';
import { CoordinateConverter } from '../../utils/CoordinateConverter';

const DEFAULT_CONFIG: DrawingConfig = {
  minPointDistance: 0.5, // Yards
  throttleMs: 16,
  simplificationTolerance: 0.2,
  smoothingTension: 0.5,
  smoothingSegments: 8,
  drawingStrokeWidth: 3,
  finalStrokeWidth: 3,
  drawingOpacity: 0.8
};

interface UseFreehandDrawingParams {
  isActive: boolean;
  selectedPlayer: Player | null;
  onRouteComplete: (route: Route) => void;
  config?: Partial<DrawingConfig>;
}

export function useFreehandDrawing({
  isActive,
  selectedPlayer,
  onRouteComplete,
  config: configOverrides
}: UseFreehandDrawingParams) {
  const config = { ...DEFAULT_CONFIG, ...configOverrides };
  const [isDrawing, setIsDrawing] = useState(false);
  const [displayPoints, setDisplayPoints] = useState<FieldPosition[]>([]);
  
  // Track the absolute field coordinates of points being drawn
  const rawFieldPointsRef = useRef<FieldPosition[]>([]);
  const lastTimeRef = useRef<number>(0);

  /**
   * Start drawing a route.
   * BUG FIX: Anchor point is now strictly the Player's field position,
   * not the screen click location.
   */
  const startDrawing = useCallback(() => {
    if (!isActive || !selectedPlayer) return;
    
    setIsDrawing(true);
    
    // The anchor is ALWAYS the player's current tactical yard position
    const anchor: FieldPosition = {
      fieldX: selectedPlayer.position.fieldX,
      fieldY: selectedPlayer.position.fieldY
    };

    rawFieldPointsRef.current = [anchor];
    setDisplayPoints([anchor]);
    lastTimeRef.current = performance.now();
  }, [isActive, selectedPlayer]);

  /**
   * Add a point to the current route.
   * Input screenX/screenY are canvas pixels from pointer.
   */
  const addPoint = useCallback((screenX: number, screenY: number) => {
    if (!isDrawing) return;
    
    const now = performance.now();
    if (now - lastTimeRef.current < config.throttleMs) return;

    // Convert current pointer to field space (yards)
    const fieldPos = CoordinateConverter.screenToField(screenX, screenY);
    const lastPoint = rawFieldPointsRef.current[rawFieldPointsRef.current.length - 1];
    
    // Distance check in yards (e.g. 0.5 yards min move)
    const dist = Math.hypot(
      fieldPos.fieldX - lastPoint.fieldX, 
      fieldPos.fieldY - lastPoint.fieldY
    );
    
    if (dist < config.minPointDistance) return;

    rawFieldPointsRef.current.push(fieldPos);
    setDisplayPoints([...rawFieldPointsRef.current]);
    lastTimeRef.current = now;
  }, [isDrawing, config.throttleMs, config.minPointDistance]);

  /**
   * Finalize the route and convert to relative Tactical Yards.
   */
  const finishDrawing = useCallback(() => {
    if (!isDrawing || !selectedPlayer || rawFieldPointsRef.current.length < 2) {
      setIsDrawing(false);
      setDisplayPoints([]);
      return;
    }

    // The first point in rawFieldPointsRef is the anchor (player's field position)
    const anchor = rawFieldPointsRef.current[0];

    // Convert absolute yard coordinates to relative yard offsets (p0 = 0,0)
    const routePoints: RoutePoint[] = rawFieldPointsRef.current.map((p, i) => ({
      id: `p${i}-${Date.now()}`,
      relX: p.fieldX - anchor.fieldX,
      relY: p.fieldY - anchor.fieldY
    }));

    const route: Route = {
      id: `route-${selectedPlayer.id}-${Date.now()}`,
      playerId: selectedPlayer.id,
      points: routePoints
    };

    onRouteComplete(route);
    setIsDrawing(false);
    setDisplayPoints([]);
    rawFieldPointsRef.current = [];
  }, [isDrawing, selectedPlayer, onRouteComplete]);

  return {
    isDrawing,
    displayPoints,
    config,
    startDrawing,
    addPoint,
    finishDrawing
  };
}