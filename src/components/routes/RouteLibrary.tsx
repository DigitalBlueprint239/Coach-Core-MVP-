
import React, { useMemo } from 'react';
import { usePlaybookData } from '../../contexts/PlaybookDataContext';
import { usePlaybookView } from '../../contexts/PlaybookViewContext';
import { usePreview } from '../../contexts/PreviewContext';
import { loadOffensiveEngineData } from '../../engine/offense/engine';
import { createRouteFromTemplate } from '../../services/routeManager';

export const RouteLibrary: React.FC = () => {
  const { activePlay, dispatch } = usePlaybookData();
  const { selectedPlayerId } = usePlaybookView();
  const { setPreviewRoute } = usePreview();
  
  // Load route templates from the engine
  const engineData = loadOffensiveEngineData();

  // Define the subset of routes we want to expose in this MVP panel
  const libraryRoutes = useMemo(() => {
    // Filter to the standard 0-9 tree for now
    return engineData.routes
      .filter(r => r.route_number >= 0 && r.route_number <= 9)
      .sort((a, b) => a.route_number - b.route_number);
  }, [engineData]);

  const handleRouteClick = (routeNumber: number) => {
    if (!activePlay || !selectedPlayerId) return;

    // 1. Find the template
    const template = engineData.routes.find(r => r.route_number === routeNumber);
    if (!template) {
      console.warn(`Route template for number ${routeNumber} not found.`);
      return;
    }

    // 2. Generate the concrete route geometry based on player position
    const newRoute = createRouteFromTemplate(activePlay, selectedPlayerId, template);

    if (newRoute) {
      // 3. Dispatch action to update state
      dispatch({
        type: 'ADD_ROUTE',
        payload: { playId: activePlay.id, route: newRoute }
      });
      // Clear preview after assignment
      setPreviewRoute(null);
    }
  };

  const handleMouseEnter = (routeNumber: number) => {
    if (!activePlay || !selectedPlayerId) return;

    const template = engineData.routes.find(r => r.route_number === routeNumber);
    if (!template) return;

    const preview = createRouteFromTemplate(activePlay, selectedPlayerId, template);
    if (preview) {
      setPreviewRoute(preview);
    }
  };

  const handleMouseLeave = () => {
    setPreviewRoute(null);
  };

  const isPlayerSelected = !!selectedPlayerId;
  const selectedPlayerLabel = selectedPlayerId 
    ? activePlay?.players.find(p => p.id === selectedPlayerId)?.label 
    : null;

  return (
    <div className="space-y-3 pt-4 border-t border-gray-700 mt-4 flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between">
        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Route Tree</h3>
        {isPlayerSelected && (
           <span className="text-[10px] font-bold text-blue-400 bg-blue-900/30 px-2 py-0.5 rounded">
             {selectedPlayerLabel ? `Target: ${selectedPlayerLabel}` : 'Player Selected'}
           </span>
        )}
      </div>
      
      {!isPlayerSelected && (
        <div className="text-xs text-yellow-500 bg-yellow-900/20 p-2 rounded border border-yellow-800/50 flex items-start gap-2">
          <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>Select an offensive player on the field to assign a route.</span>
        </div>
      )}

      <div className="flex-1 overflow-y-auto pr-1 space-y-1 custom-scrollbar">
        {libraryRoutes.map((route) => (
          <button
            key={route.route_id}
            onClick={() => handleRouteClick(route.route_number)}
            onMouseEnter={() => handleMouseEnter(route.route_number)}
            onMouseLeave={handleMouseLeave}
            disabled={!isPlayerSelected}
            className={`
              w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-sm transition-all group relative overflow-hidden
              ${isPlayerSelected 
                ? 'bg-gray-800 border-gray-700 text-gray-200 hover:bg-gray-700 hover:border-gray-500 hover:shadow-md' 
                : 'bg-gray-900/50 border-gray-800 text-gray-600 cursor-not-allowed opacity-60'
              }
            `}
          >
            <div className="flex items-center gap-3 relative z-10">
              <span className={`
                font-mono text-xs font-bold w-5 h-5 flex items-center justify-center rounded
                ${isPlayerSelected ? 'bg-gray-700 text-gray-300 group-hover:bg-blue-600 group-hover:text-white' : 'bg-gray-800 text-gray-600'}
                transition-colors
              `}>
                {route.route_number}
              </span>
              <span className="font-medium">{route.route_name}</span>
            </div>
            
            {isPlayerSelected && (
              <svg className="w-4 h-4 text-blue-400 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
