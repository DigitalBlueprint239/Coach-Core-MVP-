
import React, { useState, useMemo } from 'react';
import { THEME } from '../theme';
import { usePlaybookData } from '../../../contexts/PlaybookDataContext';
import { usePlaybookView } from '../../../contexts/PlaybookViewContext';
import { formationCatalog } from '../../../services/formationCatalog';
import { featureFlags } from '../../../config/featureFlags';
import { loadOffensiveEngineData } from '../../../engine/offense/engine';
import { detectConcept, PlayRouteInstance } from '../../../engine/offense/conceptDetection';
import { checkVerticalSpacing, PositionedRoutePoint } from '../../../engine/offense/spacingEngine';
import { RouteLibrary } from '../../../components/routes/RouteLibrary';
import { Accordion, AccordionSection } from '../../../components/common/Accordion';
import { FormationCategory, FormationShell } from '../../../types/formations';
import { PlayerColorSettings } from './PlayerColorSettings';

type Tab = 'Layout' | 'Design' | 'Props';

export const SmartInspector: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('Layout');
  const { activePlay, dispatch } = usePlaybookData();
  const { 
    selectedPlayerIds, 
    showDefensePlayers, 
    toggleDefense,
    fieldHashVariant,
    setFieldHashVariant,
    usePositionColors,
    defaultPlayerColor,
    setUsePositionColors,
    setDefaultPlayerColor
  } = usePlaybookView();

  const detectedConcept = useMemo(() => {
    if (!featureFlags.offensiveEngineConceptDetection || !activePlay) return null;
    const engineRoutes: PlayRouteInstance[] = activePlay.routes.map(r => ({ playerId: r.playerId, routeName: r.label || 'Unknown Route' }));
    if (engineRoutes.length > 0 && engineRoutes[0].routeName === 'Unknown Route') return null;
    return detectConcept(engineRoutes, loadOffensiveEngineData().concepts);
  }, [activePlay?.routes]);

  const spacingWarnings = useMemo(() => {
    if (!featureFlags.offensiveEngineSpacingHints || !activePlay || activePlay.routes.length < 2) return [];
    const PIXELS_PER_YARD = 1000 / 53.33;
    const routePoints: PositionedRoutePoint[] = activePlay.routes
      .filter(r => r.points.length > 0)
      .map(r => {
        const lastPoint = r.points[r.points.length - 1];
        return { routeId: r.id, x: lastPoint.position.x / PIXELS_PER_YARD, y: lastPoint.position.y / PIXELS_PER_YARD };
      });
    return checkVerticalSpacing(routePoints, loadOffensiveEngineData().spacingRules);
  }, [activePlay?.routes]);

  const handleApplyFormation = (formationId: string) => {
    if (activePlay && window.confirm("Applying a new formation will clear current routes. Continue?")) {
        dispatch({ type: 'APPLY_FORMATION', payload: { playId: activePlay.id, formationId } });
    }
  };

  const handleClearRoutes = () => {
    if (activePlay && selectedPlayerIds.length > 0) {
      selectedPlayerIds.forEach(pid => {
        dispatch({ type: 'CLEAR_PLAYER_ROUTES', payload: { playId: activePlay.id, playerId: pid } });
      });
    }
  };

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (activePlay) {
      dispatch({ type: 'UPDATE_NOTES', payload: { playId: activePlay.id, notes: e.target.value } });
    }
  };

  if (!activePlay) return null;

  return (
    <div className="flex flex-col h-full border-l z-20 shadow-xl" style={{ width: '320px', backgroundColor: THEME.colors.surface2, borderColor: THEME.colors.surface3 }}>
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Play Inspector</h2>
        <h1 className="text-xl font-bold text-white mt-1 truncate">{activePlay.name}</h1>
      </div>

      <div className="flex border-b border-gray-700">
        {(['Layout', 'Design', 'Props'] as Tab[]).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 py-3 text-xs font-bold uppercase relative ${activeTab === tab ? 'text-white' : 'text-gray-500'}`}>
            {tab}
            {activeTab === tab && <div className="absolute bottom-0 left-0 w-full h-0.5" style={{ backgroundColor: THEME.colors.primary }} />}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
        {activeTab === 'Layout' && (
           <div className="space-y-6">
             <div className="space-y-2">
                <label className="text-xs text-gray-400 font-bold uppercase">Field Standard</label>
                <div className="flex gap-1 bg-gray-800 p-1 rounded-lg">
                  {(['HS', 'NCAA', 'NFL'] as const).map(variant => (
                    <button key={variant} onClick={() => setFieldHashVariant(variant)} className={`flex-1 py-1.5 rounded text-xs ${fieldHashVariant === variant ? 'bg-indigo-600 text-white' : 'text-gray-400'}`}>{variant}</button>
                  ))}
               </div>
             </div>
             <div className="space-y-2">
                <label className="text-xs text-gray-400 font-bold uppercase">Formations</label>
                <Accordion persistKey="inspector-formations">
                  {/* ... formations list ... */}
                </Accordion>
             </div>
           </div>
        )}
        
        {activeTab === 'Design' && (
           <div className="space-y-6">
             {selectedPlayerIds.length > 0 ? (
                <div className="space-y-2">
                    <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Selection ({selectedPlayerIds.length})</h3>
                    <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
                      <button onClick={handleClearRoutes} className="w-full py-2 bg-red-900/30 text-red-400 border border-red-900/50 rounded text-sm font-medium">Clear Route(s)</button>
                    </div>
                </div>
             ) : (
                <div className="p-4 border border-dashed border-gray-700 rounded-lg text-center text-gray-500 text-xs">Select players to edit</div>
             )}
             <RouteLibrary />
           </div>
        )}

        {activeTab === 'Props' && (
           <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs text-gray-400 font-bold uppercase">Coaching Notes</label>
                <textarea 
                  className="w-full h-48 bg-gray-800 border border-gray-700 rounded-lg p-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all placeholder-gray-500"
                  placeholder="Explain the progression, key reads, or blocking logic..."
                  value={activePlay.notes || ''}
                  onChange={handleNotesChange}
                />
              </div>
           </div>
        )}
      </div>
    </div>
  );
};
