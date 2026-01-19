import React, { useState, useCallback, useMemo } from 'react';
import { THEME } from './theme';
import { InspectorPanel } from '../../components/inspector';
import { ShortcutsModal } from '../../components/shortcuts';
import { KonvaFieldCanvas } from './canvas/KonvaFieldCanvas';
import { InstallListPanel } from '../../components/InstallListPanel';
import { usePlaybookData } from '../../contexts/PlaybookDataContext';
import { usePlaybookView } from '../../contexts/PlaybookViewContext';
import { ConceptHUD } from './components/ConceptHUD';
import { BottomToolbar, ZOOM_CONFIG } from '../../components/toolbar';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';

export const SmartPlaybookLayout: React.FC = () => {
  const { state, activePlay, dispatch } = usePlaybookData();
  const { 
    interactionMode, setInteractionMode, 
    selectedPlayerId, selectedRouteId, 
    setSelectedPlayerId, setSelectedRouteId,
    fieldHashVariant, setFieldHashVariant
  } = usePlaybookView();
  
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [zoom, setZoom] = useState(1);

  const selectedPlayer = useMemo(() => 
    activePlay?.players?.find(p => p.id === selectedPlayerId) || null
  , [activePlay, selectedPlayerId]);

  const selectedRoute = useMemo(() => 
    activePlay?.routes?.find(r => r.id === selectedRouteId) || null
  , [activePlay, selectedRouteId]);

  const handleZoomIn = useCallback(() => setZoom(prev => Math.min(ZOOM_CONFIG.max, prev * ZOOM_CONFIG.step)), []);
  const handleZoomOut = useCallback(() => setZoom(prev => Math.max(ZOOM_CONFIG.min, prev / ZOOM_CONFIG.step)), []);
  const handleZoomFit = useCallback(() => setZoom(1), []);

  const shortcutHandlers = useMemo(() => ({
    onToolSelect: () => setInteractionMode('select'),
    onToolRoute: () => setInteractionMode('route'),
    onToolBlock: () => setInteractionMode('block'),
    onToolMotion: () => setInteractionMode('motion'),
    onToolText: () => setInteractionMode('text'),
    onToolEraser: () => setInteractionMode('eraser'),
    onUndo: () => dispatch({ type: 'UNDO' }),
    onRedo: () => dispatch({ type: 'REDO' }),
    onDelete: () => {
        if (selectedRouteId && activePlay) {
            const route = activePlay.routes.find(r => r.id === selectedRouteId);
            if (route) {
                dispatch({ type: 'CLEAR_PLAYER_ROUTES', payload: { playId: activePlay.id, playerId: route.playerId } });
                setSelectedRouteId(null);
                return;
            }
        }
        if (selectedPlayerId && activePlay) {
            dispatch({ type: 'CLEAR_PLAYER_ROUTES', payload: { playId: activePlay.id, playerId: selectedPlayerId } });
        }
    },
    onZoomIn: handleZoomIn,
    onZoomOut: handleZoomOut,
    onZoomFit: handleZoomFit,
    onShowShortcuts: () => setShowShortcuts(true),
    onEscape: () => {
      if (showShortcuts) setShowShortcuts(false);
      else { setSelectedPlayerId(null); setSelectedRouteId(null); }
    },
    onPlayPause: () => {},
    onToggleGrid: () => {},
  }), [dispatch, selectedPlayerId, selectedRouteId, activePlay, handleZoomIn, handleZoomOut, handleZoomFit, showShortcuts, setInteractionMode, setSelectedPlayerId, setSelectedRouteId]);

  useKeyboardShortcuts(shortcutHandlers);

  // Defensive History Selection: Prevents property access errors on undefined stacks
  const activeHistory = (state.activePlayId && state.history) ? state.history[state.activePlayId] : null;
  const canUndo = !!(activeHistory?.undoStack?.length);
  const canRedo = !!(activeHistory?.redoStack?.length);

  return (
    <div className="flex w-screen h-screen overflow-hidden" style={{ backgroundColor: THEME.colors.background, color: THEME.colors.text.primary }}>
      <ShortcutsModal isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />

      <div className="flex-shrink-0 h-full z-10"><InstallListPanel /></div>

      <div className="flex flex-1 min-w-0 min-h-0 flex-col">
        <div className="h-12 border-b border-gray-800 flex items-center px-4 justify-between flex-shrink-0" style={{ backgroundColor: THEME.colors.surface1 }}>
            <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-gray-400">Coach Core</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-900 text-blue-200">AI PRO</span>
            </div>
            <button onClick={() => setShowShortcuts(true)} className="text-xs text-gray-500 hover:text-white flex items-center gap-1 transition-colors">
              Shortcuts (⌘/)
            </button>
        </div>

        <div className="flex-1 relative bg-black flex flex-col min-w-0 min-h-0">
            <div className="flex-1 relative overflow-hidden bg-[#0F1419]">
               <ConceptHUD />
               <KonvaFieldCanvas zoom={zoom} onZoomChange={setZoom} />
            </div>
            <BottomToolbar 
              activeTool={interactionMode as any} 
              onToolChange={setInteractionMode as any} 
              onUndo={() => dispatch({ type: 'UNDO' })} 
              onRedo={() => dispatch({ type: 'REDO' })} 
              canUndo={canUndo} 
              canRedo={canRedo} 
              zoom={zoom} 
              onZoomIn={handleZoomIn} 
              onZoomOut={handleZoomOut} 
              onZoomFit={handleZoomFit} 
            />
        </div>
      </div>

      <div className="flex-shrink-0 h-full z-20 shadow-xl border-l border-gray-800">
        <InspectorPanel 
          selectedPlayer={selectedPlayer}
          selectedRoute={selectedRoute}
          currentFormation={activePlay?.formationId || ''}
          hashVariant={fieldHashVariant}
          lineOfScrimmage={activePlay?.yardLine || 25}
          onPlayerUpdate={(pid, updates) => {
             if (!activePlay) return;
             if (updates.position) {
                dispatch({
                  type: 'TACTICAL_ADJUST',
                  payload: { playId: activePlay.id, playerId: pid, position: updates.position },
                  meta: { isFinal: true }
                });
             } else {
                dispatch({ type: 'UPDATE_PLAYER', payload: { playId: activePlay.id, playerId: pid, updates } });
             }
          }}
          onRouteUpdate={(rid, u) => {
             if (activePlay && selectedRoute) {
               dispatch({ type: 'TACTICAL_ADJUST', payload: { 
                 playId: activePlay.id, 
                 playerId: selectedRoute.playerId, 
                 position: activePlay.players.find(p => p.id === selectedRoute.playerId)!.position,
                 route: { ...selectedRoute, ...u } 
               }, meta: { isFinal: true } });
             }
          }}
          onFormationChange={(fid) => {
             if (activePlay) {
                dispatch({ type: 'APPLY_FORMATION', payload: { playId: activePlay.id, formationId: fid } });
             }
          }}
          onHashVariantChange={setFieldHashVariant}
          onLineOfScrimmageChange={(yardLine) => {
             if (activePlay) {
                dispatch({ type: 'SET_LOS', payload: { playId: activePlay.id, yardLine } });
             }
          }}
        />
      </div>
    </div>
  );
};