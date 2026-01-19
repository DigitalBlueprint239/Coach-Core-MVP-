import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { Stage, Layer, Group, Line, Rect } from 'react-konva';
import Konva from 'konva';
import { usePlaybookData } from '../../../contexts/PlaybookDataContext';
import { usePlaybookView } from '../../../contexts/PlaybookViewContext';
import { useRouteInteraction } from '../../../routes/hooks/useRouteInteraction';
import { Route, FieldPosition } from '../../../types';
import { 
  CANVAS, 
  fieldToScreen, 
  screenToField, 
  CoordinateConverter
} from '../../../utils/CoordinateConverter';

import { YardGridLayer } from './layers/YardGridLayer';
import { HashMarksLayer } from './layers/HashMarksLayer';
import { YardNumbersLayer } from './layers/YardNumbersLayer';
import { PlayersLayer } from './layers/PlayersLayer';
import { RoutesLayer } from './layers/RoutesLayer';
import { PreviewLayer } from '../../../routes/components/PreviewLayer';
import { AnimationControls } from '../../../components/AnimationControls';
import { usePlayAnimation } from '../../../hooks/usePlayAnimation';

export const KonvaFieldCanvas: React.FC<{ zoom: number, onZoomChange: (z: number) => void }> = ({ zoom, onZoomChange }) => {
  const stageRef = useRef<Konva.Stage>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [screenSize, setScreenSize] = useState({ width: 0, height: 0 });
  const [playerSprites, setPlayerSprites] = useState<Map<string, Konva.Group>>(new Map());
  const [isMounted, setIsMounted] = useState(false);

  const { activePlay, dispatch } = usePlaybookData();
  const { 
    interactionMode, 
    selectedPlayerIds, 
    setSelectedRouteId, 
    selectedRouteId,
    fieldHashVariant,
    usePositionColors,
    defaultPlayerColor,
    togglePlayerSelection,
    setSelectedPlayerIds
  } = usePlaybookView();

  useEffect(() => {
    setIsMounted(true);
    const handleResize = () => {
      if (containerRef.current) {
        const width = containerRef.current.offsetWidth;
        const height = containerRef.current.offsetHeight;
        if (width > 0 && height > 0) {
          setScreenSize({ width, height });
        }
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      setIsMounted(false);
    };
  }, []);

  const baseScale = Math.min(screenSize.width / CANVAS.WIDTH, screenSize.height / CANVAS.HEIGHT) || 1;
  const totalScale = baseScale * zoom;
  const offsetX = (screenSize.width - (CANVAS.WIDTH * totalScale)) / 2;
  const offsetY = (screenSize.height - (CANVAS.HEIGHT * totalScale)) / 2;

  const handlePlayerMove = useCallback((playerId: string, fieldPosition: FieldPosition) => {
    if (!activePlay) return;
    dispatch({
      type: 'MOVE_PLAYER',
      payload: { 
        playId: activePlay.id, 
        playerId, 
        position: fieldPosition 
      }
    });
  }, [activePlay, dispatch]);

  const handleRouteComplete = (route: Route) => {
    if (!activePlay) return;
    dispatch({ type: 'ADD_ROUTE', payload: { playId: activePlay.id, route } });
  };

  const { startRouteForPlayer, addPoint, points: routePoints, activePlayerId } = useRouteInteraction({
    interactionMode,
    onRouteComplete: handleRouteComplete
  });

  const animRouteData = useMemo(() => {
    if (!activePlay) return [];
    return activePlay.routes.map(r => {
      const player = activePlay.players.find(p => p.id === r.playerId);
      const startX = player?.position.fieldX ?? 0;
      const startY = player?.position.fieldY ?? 0;
      return {
        playerId: r.playerId,
        points: r.points.map(p => {
          const screen = fieldToScreen(startX + p.relX, startY + p.relY);
          return { x: screen.x, y: screen.y };
        })
      };
    });
  }, [activePlay?.routes, activePlay?.players]);

  const anim = usePlayAnimation({
    routes: isMounted ? animRouteData : [],
    playerSprites,
  });

  const handlePlayerMount = useCallback((id: string, node: Konva.Group | null) => {
    setPlayerSprites(prev => {
      const next = new Map(prev);
      if (node && node.getLayer()) {
        next.set(id, node);
      } else {
        next.delete(id);
      }
      return next;
    });
  }, []);

  const handleWheel = useCallback((e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const direction = e.evt.deltaY > 0 ? -1 : 1;
    onZoomChange(Math.max(0.2, Math.min(5, zoom * (direction > 0 ? 1.1 : 0.9))));
  }, [zoom, onZoomChange]);

  const handleStageInteraction = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (e.target === e.target.getStage()) {
      if (interactionMode === 'route') {
         const stage = e.target.getStage();
         const ptr = stage?.getPointerPosition();
         if (ptr) {
            const screenX = (ptr.x - offsetX) / totalScale;
            const screenY = (ptr.y - offsetY) / totalScale;
            addPoint(screenX, screenY);
         }
      } else if (e.type === 'click' || e.type === 'tap') {
        setSelectedPlayerIds([]);
        setSelectedRouteId(null);
      }
    }
  };

  if (!activePlay || screenSize.width <= 0) return <div ref={containerRef} className="w-full h-full bg-[#0F1419]" />;

  return (
    <div ref={containerRef} className="w-full h-full bg-[#0F1419] relative overflow-hidden">
      <Stage
        ref={stageRef}
        width={screenSize.width}
        height={screenSize.height}
        onWheel={handleWheel}
        onClick={handleStageInteraction}
        onTap={handleStageInteraction}
        onTouchMove={handleStageInteraction}
      >
        <Layer>
          <Group scaleX={totalScale} scaleY={totalScale} x={offsetX} y={offsetY}>
            <Rect x={0} y={0} width={CANVAS.WIDTH} height={CANVAS.HEIGHT} fill="#111811" listening={false} />
            <YardGridLayer yardLine={activePlay.yardLine} />
            <HashMarksLayer variant={fieldHashVariant as any} yardLine={activePlay.yardLine} />
            <YardNumbersLayer yardLine={activePlay.yardLine} />
            
            <Line
              /* FIX: LOS_SCREEN_Y is accessed from CoordinateConverter namespace instead of direct export */
              points={[0, CoordinateConverter.LOS_SCREEN_Y, CANVAS.WIDTH, CoordinateConverter.LOS_SCREEN_Y]}
              stroke="#22D3EE"
              strokeWidth={1 / totalScale}
              dash={[10, 5]}
              opacity={0.6}
              listening={false}
            />

            <PreviewLayer />
            
            <RoutesLayer 
              routes={activePlay.routes} 
              players={activePlay.players}
              selectedRouteId={selectedRouteId} 
              onRouteUpdate={(id, points) => dispatch({ 
                type: 'UPDATE_ROUTE', 
                payload: { playId: activePlay.id, route: { ...activePlay.routes.find(r => r.id === id)!, points } } 
              })} 
              onRouteSelect={setSelectedRouteId} 
            />

            <PlayersLayer
              players={activePlay.players}
              selectedPlayerIds={selectedPlayerIds}
              onPlayerClick={(id, x, y, multi) => togglePlayerSelection(id, multi)}
              onPlayerMove={handlePlayerMove}
              onPlayerMount={handlePlayerMount}
              isDraggable={interactionMode === 'select' && !anim.isPlaying}
              defaultColor={defaultPlayerColor}
            />

            {interactionMode === 'route' && routePoints.length > 0 && activePlayerId && (
              <Line
                points={routePoints.flatMap(p => {
                    const player = activePlay.players.find(pl => pl.id === activePlayerId);
                    if (!player) return [];
                    const screen = fieldToScreen(
                        player.position.fieldX + p.relX, 
                        player.position.fieldY + p.relY
                    );
                    return [screen.x, screen.y];
                })}
                stroke="#FFFFFF"
                strokeWidth={2 / totalScale}
                dash={[5, 5]}
                opacity={0.5}
                listening={false}
              />
            )}
          </Group>
        </Layer>
      </Stage>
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