
import React, { useMemo } from 'react';
import { usePlaybookData } from '../../../contexts/PlaybookDataContext';
import { featureFlags } from '../../../config/featureFlags';
import { loadOffensiveEngineData } from '../../../engine/offense/engine';
import { detectConcept, PlayRouteInstance } from '../../../engine/offense/conceptDetection';

export const ConceptHUD: React.FC = () => {
  const { activePlay } = usePlaybookData();

  const detectedConcept = useMemo(() => {
    if (!featureFlags.offensiveEngineConceptDetection || !activePlay) return null;
    
    const engineRoutes: PlayRouteInstance[] = activePlay.routes.map(r => ({
      playerId: r.playerId,
      routeName: r.label || 'Unknown Route'
    }));

    // Stub: If detected as "Unknown", skip
    if (engineRoutes.length === 0 || engineRoutes[0].routeName === 'Unknown Route') return null;

    const engineData = loadOffensiveEngineData();
    return detectConcept(engineRoutes, engineData.concepts);
  }, [activePlay?.routes]);

  if (!detectedConcept) return null;

  return (
    <div className="absolute top-4 right-4 z-30 flex flex-col items-end pointer-events-none animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="bg-indigo-900/80 backdrop-blur-md border border-indigo-500/50 text-white px-3 py-1.5 rounded-full shadow-lg shadow-indigo-500/20 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
        <span className="text-xs font-bold uppercase tracking-wider">{detectedConcept.concept_name}</span>
      </div>
      {detectedConcept.coaching_cue && (
         <div className="mt-1 mr-1 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-[10px] text-gray-300 max-w-[200px] text-right">
           {detectedConcept.coaching_cue}
         </div>
      )}
    </div>
  );
};
