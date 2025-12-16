/**
 * @deprecated REPLACED BY src/features/smartPlaybook/components/SmartInspector.tsx
 * Do not make new changes here. Logic has been ported to the V2 inspector.
 */

import React, { useState, useMemo } from 'react';
import { usePlaybookData } from '../contexts/PlaybookDataContext';
import { usePlaybookView } from '../contexts/PlaybookViewContext';
import { Button } from './common/Button';
import { formationCatalog } from '../services/formationCatalog';

// Engine Integration
import { featureFlags } from '../config/featureFlags';
import { loadOffensiveEngineData } from '../engine/offense/engine';
import { detectConcept, PlayRouteInstance } from '../engine/offense/conceptDetection';
import { FormationCategory } from '../types/formations';

type Tab = 'Design' | 'Formation' | 'Details';

export const InspectorPanel: React.FC = () => {
  const { activePlay, dispatch } = usePlaybookData();
  const { selectedPlayerId, showDefensePlayers, toggleDefense } = usePlaybookView();
  const [activeTab, setActiveTab] = useState<Tab>('Design');

  const handleClearRoute = () => {
    if (activePlay && selectedPlayerId) {
      dispatch({ 
        type: 'CLEAR_PLAYER_ROUTES', 
        payload: { playId: activePlay.id, playerId: selectedPlayerId } 
      });
    }
  };

  const handleApplyFormation = (formationId: string) => {
    if (!activePlay) return;
    if (window.confirm("Applying a new formation will clear current routes. Continue?")) {
        dispatch({
            type: 'APPLY_FORMATION',
            payload: { playId: activePlay.id, formationId }
        });
    }
  };

  const handleHashChange = (hash: 'left' | 'middle' | 'right') => {
    if (!activePlay) return;
    dispatch({ type: 'SET_HASH', payload: { playId: activePlay.id, hash } });
  };

  // --- Concept Detection (Read-Only) ---
  const detectedConcept = useMemo(() => {
    if (!featureFlags.offensiveEngineConceptDetection || !activePlay) return null;
    
    // Map existing play routes to Engine instances
    const engineRoutes: PlayRouteInstance[] = activePlay.routes.map(r => ({
      playerId: r.playerId,
      routeName: r.label || 'Unknown Route' // In a real app, we'd analyze geometry. Here we rely on labels.
    }));
    
    // If no labels, try to guess from break direction (stub for v1)
    if (engineRoutes.length > 0 && engineRoutes[0].routeName === 'Unknown Route') {
       // v1 Mock: If we have 3 routes, pretend it's Mesh for demo if flag is on
       // In reality, the Drawing tool needs to assign labels to routes.
       return null;
    }

    const engineData = loadOffensiveEngineData();
    return detectConcept(engineRoutes, engineData.concepts);
  }, [activePlay?.routes]);


  if (!activePlay) return <div className="w-[320px] bg-[var(--cc-surface-2)] border-l border-[var(--cc-border-subtle)]" />;

  // Merge Legacy + Engine Formations for Display
  const allFormations = [...formationCatalog];
  if (featureFlags.offensiveEngineEnabled) {
    const engineData = loadOffensiveEngineData();
    // Simple mapper to make engine formations look like catalog entries for the list
    const engineEntries = engineData.formations.map(f => ({
       id: f.formation_id,
       name: f.formation_name,
       family: 'engine_v1' as any,
       category: 'spread' as FormationCategory,
       personnel: f.personnel,
       alignmentRules: {} as any 
    }));
    allFormations.push(...engineEntries);
  }

  const groupedFormations = allFormations.reduce((acc, curr) => {
    if (!acc[curr.family]) acc[curr.family] = [];
    acc[curr.family].push(curr);
    return acc;
  }, {} as Record<string, typeof allFormations>);

  return (
    <div className="flex flex-col h-full bg-[var(--cc-surface-2)] border-l border-[var(--cc-border-subtle)] w-[320px] flex-shrink-0 shadow-xl z-20">
      {/* Sticky Header */}
      <div className="p-5 bg-[var(--cc-surface-2)] z-10 border-b border-[var(--cc-border-subtle)] h-[80px] flex flex-col justify-center">
        <h2 className="text-xl font-bold text-[var(--cc-text-primary)] leading-tight truncate">{activePlay.name}</h2>
        <div className="flex items-center gap-2 mt-2">
          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[var(--cc-surface-3)] text-[var(--cc-text-secondary)] uppercase tracking-wider border border-[var(--cc-border-subtle)]">
            {allFormations.find(f => f.id === activePlay.formationId)?.name || 'Custom'}
          </span>
           <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[var(--cc-surface-3)] text-[var(--cc-text-secondary)] uppercase tracking-wider border border-[var(--cc-border-subtle)]">
            {activePlay.hashPosition || 'Middle'}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex w-full bg-[var(--cc-surface-2)] border-b border-[var(--cc-border-subtle)]">
        {(['Design', 'Formation', 'Details'] as Tab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              flex-1 py-3 text-xs font-bold uppercase tracking-wide transition-colors relative
              ${activeTab === tab 
                ? 'text-[var(--cc-text-primary)]' 
                : 'text-[var(--cc-text-secondary)] hover:text-[var(--cc-text-primary)] hover:bg-[var(--cc-surface-3)]'
              }
            `}
          >
            {tab}
            {activeTab === tab && (
              <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[var(--cc-brand-primary)]" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {activeTab === 'Design' && (
          <>
             {/* Concept Detection Banner */}
             {detectedConcept && (
               <div className="bg-indigo-900/40 border border-indigo-500/30 p-3 rounded-lg animate-pulse">
                  <div className="flex items-center gap-2 mb-1">
                    <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span className="text-xs font-bold text-indigo-200 uppercase tracking-wider">Concept Detected</span>
                  </div>
                  <div className="text-sm font-bold text-white">{detectedConcept.concept_name}</div>
                  <div className="text-xs text-indigo-200 mt-1">{detectedConcept.coaching_cue}</div>
               </div>
             )}

             {/* Hash Selection */}
             <div className="space-y-2">
               <h3 className="text-[10px] font-bold text-[var(--cc-text-secondary)] uppercase tracking-wider">Ball Placement (Hash)</h3>
               <div className="flex rounded-md shadow-sm" role="group">
                 {(['left', 'middle', 'right'] as const).map((hash) => (
                   <button
                     key={hash}
                     onClick={() => handleHashChange(hash)}
                     className={`
                       flex-1 px-4 py-2 text-xs font-medium border border-[var(--cc-border-subtle)] first:rounded-l-lg last:rounded-r-lg
                       ${activePlay.hashPosition === hash 
                         ? 'bg-[var(--cc-brand-primary)] text-[var(--cc-surface-1)] border-[var(--cc-brand-primary)]' 
                         : 'bg-[var(--cc-surface-3)] text-[var(--cc-text-secondary)] hover:bg-[var(--cc-surface-1)]'
                       }
                     `}
                   >
                     {hash.charAt(0).toUpperCase() + hash.slice(1)}
                   </button>
                 ))}
               </div>
             </div>

            {/* Contextual Actions */}
            {selectedPlayerId && (
              <div className="space-y-2">
                <h3 className="text-[10px] font-bold text-[var(--cc-text-secondary)] uppercase tracking-wider">Selected Player</h3>
                <div className="bg-[var(--cc-surface-3)] rounded-lg p-3 border border-[var(--cc-border-subtle)]">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-bold text-[var(--cc-text-primary)] text-sm">Player {selectedPlayerId.split('-')[1] || selectedPlayerId}</span>
                  </div>
                  <Button 
                    variant="secondary" 
                    size="sm" 
                    className="w-full text-red-400 hover:text-red-300 hover:bg-red-900/20 border-red-900/30"
                    onClick={handleClearRoute}
                  >
                    Clear Route
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-[10px] font-bold text-[var(--cc-text-secondary)] uppercase tracking-wider">Field Options</h3>
              <div className="bg-[var(--cc-surface-3)] rounded-lg p-3 space-y-3 border border-[var(--cc-border-subtle)]">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--cc-text-primary)]">Show Defense</span>
                  <button 
                    onClick={toggleDefense}
                    className={`w-8 h-4 rounded-full relative transition-colors ${showDefensePlayers ? 'bg-[var(--cc-brand-primary)]' : 'bg-gray-600'}`}
                  >
                    <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-all ${showDefensePlayers ? 'right-0.5' : 'left-0.5'}`} />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'Formation' && (
           <div className="space-y-6">
             {Object.entries(groupedFormations).map(([family, fList]) => {
                const formations = fList as typeof formationCatalog;
                return (
                <div key={family} className="space-y-2">
                    <h3 className="text-[10px] font-bold text-[var(--cc-text-secondary)] uppercase tracking-wider">
                        {family.replace('_', ' ')}
                    </h3>
                    <div className="grid grid-cols-1 gap-2">
                        {formations.map(f => (
                            <button
                                key={f.id}
                                onClick={() => handleApplyFormation(f.id)}
                                className={`
                                    flex items-center justify-between px-3 py-2 rounded-md text-sm transition-all
                                    border border-[var(--cc-border-subtle)]
                                    ${activePlay.formationId === f.id 
                                        ? 'bg-[var(--cc-brand-primary)] text-[var(--cc-surface-1)] font-bold shadow-lg shadow-cyan-900/20' 
                                        : 'bg-[var(--cc-surface-3)] text-[var(--cc-text-primary)] hover:bg-[var(--cc-surface-1)]'
                                    }
                                `}
                            >
                                <span>{f.name}</span>
                                {activePlay.formationId === f.id && (
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
             )})}
           </div>
        )}

        {activeTab === 'Details' && (
          <div className="space-y-2">
             <h3 className="text-[10px] font-bold text-[var(--cc-text-secondary)] uppercase tracking-wider">Coaching Notes</h3>
             <textarea 
               className="w-full bg-[var(--cc-surface-3)] border border-[var(--cc-border-subtle)] rounded-lg p-3 text-sm text-[var(--cc-text-primary)] focus:outline-none focus:border-[var(--cc-brand-primary)] resize-none h-40 placeholder-[var(--cc-text-secondary)]"
               placeholder="Add notes..."
             />
          </div>
        )}
      </div>
    </div>
  );
};