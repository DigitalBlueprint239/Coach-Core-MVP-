import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { Stage, Layer, Group, Line, Rect } from 'react-konva';
import Konva from 'konva';
import { usePlaybookData } from '../../../contexts/PlaybookDataContext';
import { usePlaybookView } from '../../../contexts/PlaybookViewContext';
import { useRouteInteraction } from '../../../routes/hooks/useRouteInteraction';
import { Route, FieldPosition } from '../../../types';
import { CoordinateConverter, CANVAS, fieldToScreen } from '../../../utils/CoordinateConverter';

import { YardGridLayer } from './layers/YardGridLayer';
import { HashMarksLayer } from './layers/HashMarksLayer';
import { YardNumbersLayer } from './layers/YardNumbersLayer';
import { PlayersLayer } from './layers/PlayersLayer';
import { RoutesLayer } from './layers/RoutesLayer';
import { CollaboratorLayer } from './layers/CollaboratorLayer';
import { PreviewLayer } from '../../../routes/components/PreviewLayer';
import { AnimationControls } from '../../../components/AnimationControls';
import { usePlayAnimation } from '../../../hooks/usePlayAnimation';
import { useQuiescentAI } from '../../../hooks/useQuiescentAI';

export const KonvaFieldCanvas: React.FC<{ zoom: number, onZoomChange: (z: number) => void }> = ({ zoom, onZoomChange }) => {
  const stageRef = useRef<Konva.Stage>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [screenSize, setScreenSize] = useState({ width: 0, height: 0 });
  const [playerSprites, setPlayerSprites] = useState<Map<string, Konva.Group>>(new Map());

  const { activePlay, dispatch, state: playbookState } = usePlaybookData();
  const { interactionMode, selectedPlayerIds, togglePlayerSelection, setSelectedPlayerIds, setSelectedRouteId, selectedRouteId } = usePlaybookView();

  useQuiescentAI();

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setScreenSize({ width: containerRef.current.offsetWidth, height: containerRef.current.offsetHeight });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const totalScale = (Math.min(screenSize.width / CANVAS.WIDTH, screenSize.height / CANVAS.HEIGHT) || 1) * zoom;
  const offsetX = (screenSize.width - (CANVAS.WIDTH * totalScale)) / 2;
  const offsetY = (screenSize.height - (CANVAS.HEIGHT * totalScale)) / 2;

  const handlePlayerMove = useCallback((playerId: string, pos: FieldPosition, isFinal: boolean) => {
    if (!activePlay) return;
    dispatch({
      type: 'TACTICAL_ADJUST',
      payload: { playId: activePlay.id, playerId, position: pos },
      meta: { isFinal }
    });
  }, [activePlay, dispatch]);

  const handleRouteComplete = (route: Route) => {
    if (!activePlay) return;
    dispatch({
      type: 'TACTICAL_ADJUST',
      payload: { 
        playId: activePlay.id, 
        playerId: route.playerId, 
        position: activePlay.players.find(p => p.id === route.playerId)!.position, 
        route 
      },
      meta: { isFinal: true }
    });
  };

  const { startRouteForPlayer, addPoint, points: routePoints, activePlayerId } = useRouteInteraction({
    interactionMode,
    onRouteComplete: handleRouteComplete
  });

  const handleStageInteraction = (e: any) => {
    const stage = e.target.getStage();
    const ptr = stage?.getPointerPosition();
    if (!ptr) return;

    const fieldPos = CoordinateConverter.screenToField((ptr.x - offsetX) / totalScale, (ptr.y - offsetY) / totalScale);
    
    dispatch({
      type: 'SYNC_COLLABORATOR',
      payload: {
        collaborator: {
          clientId: playbookState.myClientId,
          name: "Coach",
          role: "OC",
          fieldX: fieldPos.fieldX,
          fieldY: fieldPos.fieldY,
          color: "#22D3EE",
          lastSeen: Date.now()
        }
      }
    });

    if (e.target === stage && interactionMode === 'route') {
      addPoint((ptr.x - offsetX) / totalScale, (ptr.y - offsetY) / totalScale);
    } else if (e.target === stage && (e.type === 'click' || e.type === 'tap')) {
      setSelectedPlayerIds([]);
      setSelectedRouteId(null);
    }
  };

  const handlePlayerMount = useCallback((id: string, node: Konva.Group | null) => {
    setPlayerSprites(prev => {
      const next = new Map(prev);
      if (node) next.set(id, node);
      else next.delete(id);
      return next;
    });
  }, []);

  const animRouteData = useMemo(() => {
    if (!activePlay?.routes) return [];
    return activePlay.routes.map(r => {
      const player = activePlay.players?.find(p => p.id === r.playerId);
      const startX = player?.position?.fieldX ?? 0;
      const startY = player?.position?.fieldY ?? 0;
      return {
        playerId: r.playerId,
        points: r.points?.map(p => {
          const screen = fieldToScreen(startX + p.relX, startY + p.relY);
          return { x: screen.x, y: screen.y };
        }) || []
      };
    });
  }, [activePlay?.routes, activePlay?.players]);

  const anim = usePlayAnimation({
    routes: animRouteData,
    playerSprites,
  });

  /**
   * CANONICAL DATA GUARD (v9.0)
   * Prevents crashes during state transitions or hydration.
   * If field data is not yet projected, render a themed skeleton.
   */
  if (!activePlay || !activePlay.players || screenSize.width <= 0) {
    return (
      <div ref={containerRef} className="w-full h-full bg-[#0F1419] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
           <div className="w-12 h-12 rounded-full border-t-2 border-cyan-400 animate-spin" />
           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Projecting Field...</span>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full bg-[#0F1419] relative overflow-hidden">
      <Stage
        ref={stageRef}
        width={screenSize.width}
        height={screenSize.height}
        onClick={handleStageInteraction}
        onMouseMove={handleStageInteraction}
      >
        <Layer>
          <Group scaleX={totalScale} scaleY={totalScale} x={offsetX} y={offsetY}>
            <Rect x={0} y={0} width={CANVAS.WIDTH} height={CANVAS.HEIGHT} fill="#080A08" />
            <YardGridLayer yardLine={activePlay.yardLine} />
            <HashMarksLayer variant="HS" yardLine={activePlay.yardLine} />
            <YardNumbersLayer yardLine={activePlay.yardLine} />
            
            <PreviewLayer />
            <CollaboratorLayer />
            
            <RoutesLayer 
              routes={activePlay.routes} 
              players={activePlay.players}
              selectedRouteId={selectedRouteId} 
              onRouteUpdate={(id, points) => {}} 
              onRouteSelect={setSelectedRouteId} 
            />

            <PlayersLayer
              players={activePlay.players}
              selectedPlayerIds={selectedPlayerIds}
              onPlayerClick={(id, x, y, multi) => interactionMode === 'route' ? startRouteForPlayer(id, x, y) : togglePlayerSelection(id, multi)}
              onPlayerMove={handlePlayerMove}
              onPlayerMount={handlePlayerMount}
              isDraggable={interactionMode === 'select'}
            />
          </Group>
        </Layer>
      </Stage>
      {activePlay.routes && activePlay.routes.length > 0 && (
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