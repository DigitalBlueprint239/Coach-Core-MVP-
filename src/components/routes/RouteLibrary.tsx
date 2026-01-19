import React, { useState, useMemo, useCallback } from 'react';
import { usePlaybookData } from '../../contexts/PlaybookDataContext';
import { usePlaybookView } from '../../contexts/PlaybookViewContext';
import { 
  ROUTE_DEFINITIONS, 
  RouteDefinition, 
  RouteDepth, 
  routeToCanvasPoints 
} from '../../engine/offense/routeDefinitions';
import { RouteCard } from './RouteCard';
import { RouteFilters } from './RouteFilters';
import { Route, RoutePoint, FieldPosition } from '../../types';
import { CoordinateConverter } from '../../utils/CoordinateConverter';

type FilterOption = 'all' | RouteDepth;

export const RouteLibrary: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
  const { activePlay, dispatch } = usePlaybookData();
  const { 
    selectedPlayerId, 
    setInteractionMode, 
    interactionMode,
    setPreviewRoute
  } = usePlaybookView();

  const selectedPlayer = useMemo(() => 
    activePlay?.players.find(p => p.id === selectedPlayerId), 
    [activePlay, selectedPlayerId]
  );

  const filteredRoutes = useMemo(() => 
    activeFilter === 'all' 
      ? ROUTE_DEFINITIONS 
      : ROUTE_DEFINITIONS.filter(r => r.depth === activeFilter),
    [activeFilter]
  );

  // Logical flip logic based on field position
  const isLeftSide = useMemo(() => 
    selectedPlayer ? selectedPlayer.fieldPosition.fieldX < 0 : false,
    [selectedPlayer]
  );

  const handleHover = useCallback((route: RouteDefinition | null) => {
    if (!selectedPlayer || !route) {
      setPreviewRoute(null);
      return;
    }

    const startPos: FieldPosition = { 
      fieldX: selectedPlayer.fieldPosition.fieldX, 
      fieldY: selectedPlayer.fieldPosition.fieldY 
    };
    
    // definitions are in yards, so we pass scale 1 to keep it in yard space for RoutePoint relX/relY
    const points = routeToCanvasPoints(route, startPos, 1, isLeftSide);

    setPreviewRoute({
      id: `preview-${route.id}`,
      playerId: selectedPlayer.id,
      points: points.map((p, i) => ({ 
        id: `p${i}`, 
        relX: p.x - startPos.fieldX, 
        relY: p.y - startPos.fieldY
      })),
      label: route.name,
      color: route.color
    } as Route);
  }, [selectedPlayer, isLeftSide, setPreviewRoute]);

  const handleClick = useCallback((route: RouteDefinition) => {
    if (!selectedPlayer || !activePlay) return;

    const startPos: FieldPosition = { 
      fieldX: selectedPlayer.fieldPosition.fieldX, 
      fieldY: selectedPlayer.fieldPosition.fieldY 
    };
    
    // Calculate relative yard points
    const points = routeToCanvasPoints(route, startPos, 1, isLeftSide);
    
    const routePoints: RoutePoint[] = points.map((p, i) => ({
      id: `p${i}-${Date.now()}`,
      relX: p.x - startPos.fieldX,
      relY: p.y - startPos.fieldY
    }));
    
    const newRoute: Route = {
      id: `route-${selectedPlayer.id}-${Date.now()}`,
      playerId: selectedPlayer.id,
      label: route.name,
      color: route.color,
      points: routePoints
    };

    dispatch({
      type: 'ADD_ROUTE',
      payload: { playId: activePlay.id, route: newRoute }
    });
    
    setPreviewRoute(null);
  }, [selectedPlayer, activePlay, isLeftSide, dispatch, setPreviewRoute]);

  return (
    <div className="space-y-4 flex flex-col h-full overflow-hidden border-t border-gray-700 pt-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Route Library</h3>
        <button
          onClick={() => setInteractionMode('route')}
          className={`
            flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-bold uppercase transition-all
            ${interactionMode === 'route' ? 'bg-cyan-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}
          `}
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
          Freehand
        </button>
      </div>

      <RouteFilters activeFilter={activeFilter} onFilterChange={setActiveFilter} />

      {!selectedPlayerId && (
        <div className="p-4 bg-yellow-900/20 border border-yellow-800/50 rounded-lg text-[11px] text-yellow-500/80 italic text-center">
          Select an offensive player on the field to browse and assign routes.
        </div>
      )}

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
        <div className="grid grid-cols-2 gap-2 pb-4">
          {filteredRoutes.map(route => (
            <RouteCard
              key={route.id}
              route={route}
              isSelected={false}
              isDisabled={!selectedPlayerId}
              onHover={handleHover}
              onClick={handleClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
};