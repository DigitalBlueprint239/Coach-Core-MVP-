import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { Stage, Layer, Rect, Line, Text, Circle, Group } from 'react-konva';
import Konva from 'konva';
import { usePlaybookData } from '../../../contexts/PlaybookDataContext';
import { usePlaybookView } from '../../../contexts/PlaybookViewContext';
import { useRouteInteraction } from '../../../routes/hooks/useRouteInteraction';
import { Player, Route, RoutePoint } from '../../../types';
import { FieldSurfaceLayer } from './layers/FieldSurfaceLayer';
import { YardGridLayer } from './layers/YardGridLayer';
import { HashMarksLayer } from './layers/HashMarksLayer';
import { YardNumbersLayer } from './layers/YardNumbersLayer';
import { PlayersLayer } from './layers/PlayersLayer';
import { RoutesLayer } from './layers/RoutesLayer';
import { usePlayAnimation } from '../../../hooks/usePlayAnimation';
import { AnimationControls } from '../../../components/AnimationControls';
import { 
  FIELD_LOGICAL_WIDTH, 
  FIELD_LOGICAL_HEIGHT, 
  FIELD_WIDTH_YARDS, 
  PIXELS_PER_YARD, 
  HASH_OFFSET_YARDS,
  FIELD_COLORS 
} from './constants';

const COLORS = {
  offense: '#22D3EE',
  defense: '#F97316',
  selection: '#FACC15',
  route: '#22D3EE',
  rubberBand: '#ffffff'
};

export const KonvaFieldCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  
  // Viewport State
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  // Animation State
  const [playerSprites, setPlayerSprites] = useState<Map<string, Konva.Group>>(new Map());

  // Context
  const { activePlay, dispatch } = usePlaybookData();
  const { 
    interactionMode, 
    selectedPlayerId, 
    setSelectedPlayerId, 
    selectedRouteId, 
    setSelectedRouteId,
    fieldHashVariant,
    usePositionColors,
    defaultPlayerColor
  } = usePlaybookView();

  // Route Interaction
  const handleRouteComplete = (route: Route) => {
    if (!activePlay) return;
    dispatch({ type: 'ADD_ROUTE', payload: { playId: activePlay.id, route } });
  };

  const handleRouteUpdate = useCallback((routeId: string, updatedPoints: RoutePoint[]) => {
    if (!activePlay) return;
    const route = activePlay.routes.find(r => r.id === routeId);
    if (route) {
        dispatch({
            type: 'UPDATE_ROUTE',
            payload: {
                playId: activePlay.id,
                route: { ...route, points: updatedPoints }
            }
        });
    }
  }, [activePlay, dispatch]);

  const { 
    startRouteForPlayer, 
    addPoint, 
    points: routePoints 
  } = useRouteInteraction({
    interactionMode,
    onRouteComplete: handleRouteComplete
  });

  // --- Animation Setup ---
  const routeData = useMemo(() => {
    return activePlay?.routes.map(r => ({
      playerId: r.playerId,
      points: r.points.map(p => p.position)
    })) || [];
  }, [activePlay?.routes]);

  const anim = usePlayAnimation({
    routes: routeData,
    playerSprites,
    onComplete: () => {
      // Optional: Reset logic when animation completes
    }
  });

  const handlePlayerMount = useCallback((id: string, node: Konva.Group | null) => {
    setPlayerSprites(prev => {
      const next = new Map(prev);
      if (node) {
        next.set(id, node);
      } else {
        next.delete(id);
      }
      return next;
    });
  }, []);

  // --- Resize Handler ---
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { offsetWidth, offsetHeight } = containerRef.current;
        setSize({ width: offsetWidth, height: offsetHeight });
        
        // Fit width initially
        const fitScale = offsetWidth / FIELD_LOGICAL_WIDTH;
        
        setScale(fitScale);
        
        // Center view on 50 yard line
        const centerY = FIELD_LOGICAL_HEIGHT / 2;
        setPosition({
          x: (offsetWidth - FIELD_LOGICAL_WIDTH * fitScale) / 2,
          y: (offsetHeight / 2) - (centerY * fitScale)
        });
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- Zoom / Pan Handlers ---
  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;

    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };

    const scaleBy = 1.05;
    const direction = e.evt.deltaY > 0 ? -1 : 1;
    const newScale = Math.max(0.2, Math.min(4.0, oldScale * (scaleBy ** direction)));

    setScale(newScale);
    setPosition({
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    });
  };

  // --- Grid Snapping ---
  const snapToGrid = useCallback((x: number, y: number) => {
    // Snap to nearest 0.5 yard (approx 9px)
    const gridSize = PIXELS_PER_YARD / 2;
    return {
      x: Math.round(x / gridSize) * gridSize,
      y: Math.round(y / gridSize) * gridSize
    };
  }, []);

  // --- Interactions ---
  const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.target === e.target.getStage()) {
      if (interactionMode === 'drawRoute') {
         const stage = e.target.getStage();
         const ptr = stage?.getPointerPosition();
         if (ptr) {
            const logicalX = (ptr.x - position.x) / scale;
            const logicalY = (ptr.y - position.y) / scale;
            addPoint(logicalX, logicalY);
         }
      } else {
        setSelectedPlayerId(null);
        setSelectedRouteId(null);
      }
    }
  };

  const handlePlayerMove = useCallback((playerId: string, x: number, y: number) => {
    if (!activePlay) return;
    dispatch({
      type: 'MOVE_PLAYER',
      payload: { playId: activePlay.id, playerId, position: { x, y } }
    });
  }, [activePlay, dispatch]);

  const handlePlayerClick = useCallback((playerId: string, x: number, y: number) => {
    if (interactionMode === 'drawRoute') {
      startRouteForPlayer(playerId, x, y);
    } else {
      setSelectedPlayerId(playerId);
      setSelectedRouteId(null);
    }
  }, [interactionMode, startRouteForPlayer, setSelectedPlayerId, setSelectedRouteId]);

  if (!activePlay) return <div className="text-white text-center p-10">No Active Play</div>;

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full bg-gray-900 overflow-hidden">
        <Stage
          ref={stageRef}
          width={size.width}
          height={size.height}
          x={position.x}
          y={position.y}
          scaleX={scale}
          scaleY={scale}
          draggable={interactionMode === 'select'}
          onWheel={handleWheel}
          onClick={handleStageClick}
        >
          {/* Layer 1: Field Surface (Cached Turf) */}
          <FieldSurfaceLayer />

          {/* Layer 2: Grid Lines (Zoom Dependent) */}
          <YardGridLayer zoom={scale} />

          {/* Layer 3: Hash Marks (Variants & Zoom Dependent) */}
          <HashMarksLayer variant={fieldHashVariant} zoom={scale} />

          {/* Layer 4: Yard Numbers (Zoom Dependent) */}
          <YardNumbersLayer zoom={scale} />

          {/* Layer 5: Markers (LOS) */}
          <Layer>
            {/* LOS Marker */}
            <Line
              points={[0, activePlay.lineOfScrimmageY, FIELD_LOGICAL_WIDTH, activePlay.lineOfScrimmageY]}
              stroke="#60A5FA"
              strokeWidth={2 / scale} // Counter-scale stroke width
              dash={[10, 5]}
              opacity={0.8}
            />
          </Layer>

          {/* Layer 6: Routes */}
          <RoutesLayer 
            routes={activePlay.routes}
            selectedRouteId={selectedRouteId}
            onRouteUpdate={handleRouteUpdate}
            onRouteSelect={setSelectedRouteId}
          />

          {/* Active Drawing Rubber Band */}
          <Layer>
            {interactionMode === 'drawRoute' && routePoints.length > 0 && (
              <Line
                points={routePoints.flatMap(p => [p.position.x, p.position.y])}
                stroke={COLORS.rubberBand}
                strokeWidth={2}
                dash={[5, 5]}
              />
            )}
          </Layer>

          {/* Layer 7: Players */}
          <PlayersLayer 
            players={activePlay.players}
            selectedPlayerId={selectedPlayerId}
            onPlayerClick={handlePlayerClick}
            onPlayerMove={handlePlayerMove}
            onPlayerMount={handlePlayerMount}
            snapToGrid={snapToGrid}
            isDraggable={interactionMode === 'select' && !anim.isPlaying}
            usePositionColors={usePositionColors}
            defaultColor={defaultPlayerColor}
          />
        </Stage>
      </div>

      {/* Animation Controls Overlay */}
      {activePlay.routes.length > 0 && (
        <AnimationControls 
          isPlaying={anim.isPlaying}
          isPaused={anim.isPaused}
          progress={anim.progress}
          currentTime={anim.currentTime}
          duration={anim.duration}
          speed={anim.speed}
          onPlayToggle={anim.toggle}
          onSeek={anim.seek}
          onReset={anim.reset}
          onStepForward={anim.stepForward}
          onStepBackward={anim.stepBackward}
          onSpeedChange={anim.setPlaybackSpeed}
        />
      )}
    </div>
  );
};