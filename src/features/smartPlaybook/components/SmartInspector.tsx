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

// --- Local Icons (Lucide-style) ---
const UsersIcon: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
);
const Grid3x3Icon: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/></svg>
);
const TargetIcon: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
);
const ShieldIcon: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>
);
const ZapIcon: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
);

const CATEGORY_CONFIG: Record<FormationCategory, { label: string; icon: React.FC<{className?: string}> }> = {
  pro: { label: 'Pro Style', icon: UsersIcon },
  spread: { label: 'Spread', icon: Grid3x3Icon },
  pistol: { label: 'Pistol & Gun', icon: TargetIcon },
  heavy: { label: 'Heavy Sets', icon: ShieldIcon },
  empty: { label: 'Empty', icon: ZapIcon }
};

export const SmartInspector: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('Layout');
  const { activePlay, dispatch } = usePlaybookData();
  const { 
    selectedPlayerId, 
    showDefensePlayers, 
    toggleDefense,
    fieldHashVariant,
    setFieldHashVariant,
    usePositionColors,
    defaultPlayerColor,
    setUsePositionColors,
    setDefaultPlayerColor
  } = usePlaybookView();

  // --- Concept Detection Logic (Ported from V1) ---
  const detectedConcept = useMemo(() => {
    if (!featureFlags.offensiveEngineConceptDetection || !activePlay) return null;
    
    const engineRoutes: PlayRouteInstance[] = activePlay.routes.map(r => ({
      playerId: r.playerId,
      routeName: r.label || 'Unknown Route'
    }));
    
    if (engineRoutes.length > 0 && engineRoutes[0].routeName === 'Unknown Route') {
       return null;
    }

    const engineData = loadOffensiveEngineData();
    return detectConcept(engineRoutes, engineData.concepts);
  }, [activePlay?.routes]);

  // --- Spacing Validation Logic ---
  const spacingWarnings = useMemo(() => {
    if (!featureFlags.offensiveEngineSpacingHints || !activePlay || activePlay.routes.length < 2) return [];

    const engineData = loadOffensiveEngineData();
    const PIXELS_PER_YARD = 1000 / 53.33;

    const routePoints: PositionedRoutePoint[] = activePlay.routes
      .filter(r => r.points.length > 0)
      .map(r => {
        const lastPoint = r.points[r.points.length - 1];
        return {
          routeId: r.id,
          x: lastPoint.position.x / PIXELS_PER_YARD,
          y: lastPoint.position.y / PIXELS_PER_YARD
        };
      });

    return checkVerticalSpacing(routePoints, engineData.spacingRules);
  }, [activePlay?.routes]);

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

  const handleClearRoute = () => {
    if (activePlay && selectedPlayerId) {
      dispatch({ 
        type: 'CLEAR_PLAYER_ROUTES', 
        payload: { playId: activePlay.id, playerId: selectedPlayerId } 
      });
    }
  };

  if (!activePlay) return null;

  // Merge Legacy + Engine Formations and Group by Category
  const allFormations: FormationShell[] = [...formationCatalog];
  
  if (featureFlags.offensiveEngineEnabled) {
    const engineData = loadOffensiveEngineData();
    const engineEntries = engineData.formations.map(f => ({
       id: f.formation_id,
       name: f.formation_name,
       family: 'engine_v1' as any,
       category: 'spread' as FormationCategory, // Default engine to spread
       personnel: f.personnel,
       alignmentRules: {} as any 
    }));
    allFormations.push(...engineEntries);
  }

  const groupedFormations = allFormations.reduce((acc, curr) => {
    const cat = curr.category || 'spread'; // Fallback
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(curr);
    return acc;
  }, {} as Record<FormationCategory, FormationShell[]>);

  // Ordered categories for display
  const displayCategories: FormationCategory[] = ['pro', 'spread', 'pistol', 'heavy', 'empty'];

  // Hash Variant descriptions for tooltip/subtitle
  const hashDescriptions = {
    HS: '53\'4" from sideline',
    NCAA: '60\' from sideline',
    NFL: '70\'9" from sideline'
  };

  return (
    <div 
      className="flex flex-col h-full border-l z-20 shadow-xl"
      style={{ 
        width: '320px', 
        backgroundColor: THEME.colors.surface2,
        borderColor: THEME.colors.surface3
      }}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Play Inspector</h2>
        <h1 className="text-xl font-bold text-white mt-1 truncate">{activePlay.name}</h1>
        <div className="flex items-center gap-2 mt-2">
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-gray-700 text-gray-300 uppercase border border-gray-600">
            {allFormations.find(f => f.id === activePlay.formationId)?.name || 'Custom'}
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-gray-700 text-gray-300 uppercase border border-gray-600">
            {activePlay.hashPosition || 'Middle'}
            </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-700">
        {(['Layout', 'Design', 'Props'] as Tab[]).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 text-xs font-bold uppercase transition-colors relative ${activeTab === tab ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            {tab}
            {activeTab === tab && (
              <div 
                className="absolute bottom-0 left-0 w-full h-0.5"
                style={{ backgroundColor: THEME.colors.primary }} 
              />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-4 space-y-6">
        
        {/* Concept Banner */}
        {detectedConcept && (
            <div className="bg-indigo-900/40 border border-indigo-500/30 p-3 rounded-lg animate-pulse">
            <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">Concept Detected</span>
            </div>
            <div className="text-sm font-bold text-white">{detectedConcept.concept_name}</div>
            <div className="text-xs text-indigo-200 mt-1">{detectedConcept.coaching_cue}</div>
            </div>
        )}

        {/* Spacing Warnings Banner */}
        {spacingWarnings.length > 0 && (
          <div className="bg-yellow-900/30 border border-yellow-600/50 p-3 rounded-lg">
             <div className="flex items-center gap-2 mb-2">
                <svg className="w-4 h-4 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="text-xs font-bold text-yellow-500 uppercase tracking-wider">Spacing Violations</span>
             </div>
             <ul className="space-y-1">
               {spacingWarnings.map((w, idx) => (
                 <li key={idx} className="text-xs text-yellow-200 leading-tight">
                   • {w.message}
                 </li>
               ))}
             </ul>
          </div>
        )}

        {activeTab === 'Layout' && (
           <div className="space-y-6">
             
             {/* Hash Marks Variant Selector (Visual) */}
             <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <label className="text-xs text-gray-400 font-bold uppercase">Field Standard</label>
                  <span className="text-[10px] text-gray-500">{hashDescriptions[fieldHashVariant]}</span>
                </div>
                <div className="flex gap-1 bg-gray-800 p-1 rounded-lg">
                  {(['HS', 'NCAA', 'NFL'] as const).map(variant => (
                    <button 
                        key={variant} 
                        onClick={() => setFieldHashVariant(variant)}
                        className={`
                            flex-1 py-1.5 rounded text-xs font-medium transition-all
                            ${fieldHashVariant === variant 
                                ? 'bg-indigo-600 text-white shadow-sm' 
                                : 'text-gray-400 hover:bg-gray-700 hover:text-white'
                            }
                        `}
                    >
                      {variant}
                    </button>
                  ))}
               </div>
             </div>

             {/* Hash Placement Selector (Positioning) */}
             <div className="space-y-2">
               <label className="text-xs text-gray-400 font-bold uppercase">Ball Placement (Hash)</label>
               <div className="flex gap-1 bg-gray-800 p-1 rounded-lg">
                  {(['left', 'middle', 'right'] as const).map(h => (
                    <button 
                        key={h} 
                        onClick={() => handleHashChange(h)}
                        className={`
                            flex-1 py-1.5 rounded text-xs font-medium transition-all
                            ${activePlay.hashPosition === h 
                                ? 'bg-blue-500 text-white shadow-sm' 
                                : 'text-gray-400 hover:bg-gray-700 hover:text-white'
                            }
                        `}
                    >
                      {h.charAt(0).toUpperCase() + h.slice(1)}
                    </button>
                  ))}
               </div>
             </div>

             {/* Formation Browser with Accordion */}
             <div className="space-y-2">
                <label className="text-xs text-gray-400 font-bold uppercase">Formations</label>
                <Accordion persistKey="inspector-formations">
                  {displayCategories.map(category => {
                    const formations = groupedFormations[category];
                    if (!formations || formations.length === 0) return null;
                    
                    const config = CATEGORY_CONFIG[category];
                    
                    return (
                      <AccordionSection
                        key={category}
                        id={category}
                        title={config.label}
                        icon={config.icon}
                        badge={formations.length}
                        defaultOpen={category === 'pro'}
                      >
                        <div className="grid grid-cols-1 gap-1 px-4">
                           {formations.map(f => (
                               <button
                                   key={f.id}
                                   onClick={() => handleApplyFormation(f.id)}
                                   className={`
                                       flex items-center justify-between px-3 py-2 rounded text-sm transition-all text-left
                                       ${activePlay.formationId === f.id 
                                           ? 'bg-blue-600 text-white font-medium' 
                                           : 'text-gray-300 hover:bg-white/10'
                                       }
                                   `}
                               >
                                   <span className="truncate">{f.name}</span>
                                   {activePlay.formationId === f.id && (
                                     <span className="w-1.5 h-1.5 rounded-full bg-white ml-2 shrink-0"/>
                                   )}
                               </button>
                           ))}
                        </div>
                      </AccordionSection>
                    );
                  })}
                </Accordion>
             </div>
           </div>
        )}
        
        {activeTab === 'Design' && (
           <div className="space-y-6">
             {/* Show Defense Toggle */}
             <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg border border-gray-700">
                <span className="text-sm font-medium text-gray-200">Show Defense</span>
                <button 
                    onClick={toggleDefense}
                    className={`w-10 h-5 rounded-full relative transition-colors ${showDefensePlayers ? 'bg-blue-500' : 'bg-gray-600'}`}
                >
                    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${showDefensePlayers ? 'right-0.5' : 'left-0.5'}`} />
                </button>
             </div>

             {/* Player Color Settings */}
             <PlayerColorSettings 
               usePositionColors={usePositionColors}
               onTogglePositionColors={setUsePositionColors}
               defaultColor={defaultPlayerColor}
               onDefaultColorChange={setDefaultPlayerColor}
             />

             {/* Selected Player Actions */}
             {selectedPlayerId ? (
                <div className="space-y-2">
                    <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Selected Player</h3>
                    <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
                    <div className="flex justify-between items-center mb-3">
                        <span className="font-bold text-white text-sm">Player {selectedPlayerId.split('-')[1] || selectedPlayerId}</span>
                    </div>
                    <button 
                        onClick={handleClearRoute}
                        className="w-full py-2 bg-red-900/30 text-red-400 border border-red-900/50 rounded hover:bg-red-900/50 transition-colors text-sm font-medium"
                    >
                        Clear Route
                    </button>
                    </div>
                </div>
             ) : (
                <div className="p-4 border border-dashed border-gray-700 rounded-lg text-center text-gray-500 text-xs">
                    Select a player to edit
                </div>
             )}
             
             {/* Route Library */}
             <RouteLibrary />
           </div>
        )}
        
        {activeTab === 'Props' && (
           <div className="space-y-4">
             <div>
               <label className="text-xs text-gray-400 font-bold uppercase">Play Name</label>
               <input 
                 type="text" 
                 value={activePlay.name}
                 readOnly 
                 className="mt-1 w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm text-white focus:border-blue-500 focus:outline-none"
               />
             </div>
             
             <div>
               <label className="text-xs text-gray-400 font-bold uppercase">Notes</label>
               <textarea 
                 className="mt-1 w-full h-32 bg-gray-800 border border-gray-700 rounded p-2 text-sm text-white resize-none focus:border-blue-500 focus:outline-none placeholder-gray-600"
                 placeholder="Add coaching notes..."
               />
             </div>
           </div>
        )}
        </div>
      </div>
    </div>
  );
};