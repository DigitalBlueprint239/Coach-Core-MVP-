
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
    if (engineRoutes.length === 0 || engineRoutes[0].routeName === 'Unknown Route') return null;
    const engineData = loadOffensiveEngineData();
    return detectConcept(engineRoutes, engineData.concepts);
  }, [activePlay?.routes]);

  if (!detectedConcept) return null;

  return (
    <div className="absolute top-6 right-6 z-30 flex flex-col items-end pointer-events-none animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex items-center gap-3 glass-panel px-4 py-2 rounded-full border-cyan-500/30 shadow-[0_0_20px_rgba(34,211,238,0.1)]">
        <div className="flex gap-1">
          <span className="w-1 h-3 bg-cyan-400 animate-[pulse_1.5s_infinite]" />
          <span className="w-1 h-3 bg-cyan-400 animate-[pulse_1.5s_infinite_0.2s]" />
          <span className="w-1 h-3 bg-cyan-400 animate-[pulse_1.5s_infinite_0.4s]" />
        </div>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400 text-hud">Concept: {detectedConcept.concept_name}</span>
      </div>
      
      {detectedConcept.coaching_cue && (
         <div className="mt-2 mr-2 bg-black/60 backdrop-blur-md px-3 py-2 rounded-lg border border-white/5 max-w-[240px] text-right">
           <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-1 text-hud">Coach Brain Intel</p>
           <p className="text-[11px] text-gray-200 leading-relaxed italic">{detectedConcept.coaching_cue}</p>
         </div>
      )}
    </div>
  );
};
