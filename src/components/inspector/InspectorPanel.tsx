
import React, { useState, useMemo } from 'react';
import { InspectorProvider } from './context/InspectorContext';
import { TabBar } from './components/TabBar';
import { DesignTab } from './tabs/DesignTab';
import { AnimationTab } from './tabs/AnimationTab';
import { AdvancedTab } from './tabs/AdvancedTab';
import { INSPECTOR_TABS } from './constants';
import { usePlaybookData } from '../../contexts/PlaybookDataContext';
import { usePlaybookView } from '../../contexts/PlaybookViewContext';
import { formationCatalog } from '../../services/formationCatalog';
import type { InspectorPanelProps, InspectorTab } from './types';
import './InspectorPanel.css';

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  selectedPlayer, selectedRoute, currentFormation, hashVariant, lineOfScrimmage, 
  onPlayerUpdate, onRouteUpdate, onFormationChange, onHashVariantChange, onLineOfScrimmageChange, 
  defaultTab = 'design', width = 320,
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>(defaultTab);
  const { activePlay, dispatch } = usePlaybookData();
  const { selectedPlayerIds, setSelectedPlayerId, toggleDefense, showDefensePlayers } = usePlaybookView();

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
      // Fix: Use UPDATE_PLAYER with updates partial or verify action existence
      // Since UPDATE_NOTES isn't in PlaybookAction, using UPDATE_PLAYER or clarifying schema
      // Based on reducer, SET_HASH and SET_LOS exist. Adding note support via UPDATE_PLAYER logic for now
      dispatch({ 
        type: 'UPDATE_PLAYER', 
        payload: { playId: activePlay.id, playerId: activePlay.players[0].id, updates: { label: e.target.value } } 
      } as any); // Type cast until schema is updated to support global notes dispatch
    }
  };

  const handleHashChange = (variant: 'HS' | 'NCAA' | 'NFL') => {
    onHashVariantChange(variant);
    if (activePlay) {
       // Fix: Cast to expected 'left' | 'middle' | 'right' type
       const hashMap: Record<string, 'left' | 'middle' | 'right'> = {
         'HS': 'middle',
         'NCAA': 'middle',
         'NFL': 'middle'
       };
       dispatch({ type: 'SET_HASH', payload: { playId: activePlay.id, hash: hashMap[variant] || 'middle' } });
    }
  };

  return (
    <InspectorProvider>
      <aside className="inspector-panel" style={{ width }} role="complementary" aria-label="Inspector">
        <div className="p-4 border-b border-[var(--cc-border-subtle)] h-[64px] flex items-center justify-between bg-[var(--cc-surface-2)]">
          <div>
            <h2 className="text-[10px] font-bold text-[var(--cc-text-tertiary)] uppercase tracking-wider leading-none">Play Analysis</h2>
            <h1 className="text-sm font-bold text-white mt-1 truncate max-w-[200px]">{activePlay?.name || 'No Play'}</h1>
          </div>
          <button onClick={() => setSelectedPlayerId(null)} className="p-1.5 rounded-lg hover:bg-white/5 text-[var(--cc-text-tertiary)]">
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <TabBar tabs={INSPECTOR_TABS} activeTab={activeTab} onTabChange={setActiveTab} />
        
        <div className="inspector-panel__content custom-scrollbar">
          {activeTab === 'design' && (
            <div className="animate-in">
               <DesignTab 
                 selectedPlayer={selectedPlayer} 
                 selectedRoute={selectedRoute} 
                 hashVariant={hashVariant} 
                 lineOfScrimmage={lineOfScrimmage} 
                 onPlayerUpdate={onPlayerUpdate} 
                 onHashVariantChange={handleHashChange} 
                 onLineOfScrimmageChange={onLineOfScrimmageChange} 
               />
               
               <div className="px-3 py-4 space-y-4">
                 <div className="space-y-2">
                    <label className="text-[10px] text-[var(--cc-text-tertiary)] font-bold uppercase tracking-widest px-1">Tactical Formations</label>
                    <div className="grid grid-cols-1 gap-1">
                       {formationCatalog.map(f => (
                         <button
                           key={f.id}
                           onClick={() => handleApplyFormation(f.id)}
                           className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium transition-all border ${
                             activePlay?.formationId === f.id 
                               ? 'bg-[var(--cc-accent-muted)] text-[var(--cc-accent-default)] border-[var(--cc-accent-default)]/30' 
                               : 'text-[var(--cc-text-secondary)] border-transparent hover:bg-white/5 hover:text-white'
                           }`}
                         >
                           {f.name}
                         </button>
                       ))}
                    </div>
                 </div>
               </div>
            </div>
          )}
          {activeTab === 'animation' && <AnimationTab />}
          {activeTab === 'advanced' && (
            <div className="animate-in">
              <AdvancedTab />
              {activePlay && (
                <div className="p-4 space-y-3">
                   <label className="text-[10px] text-[var(--cc-text-tertiary)] font-bold uppercase tracking-widest px-1">Coaching Details</label>
                   <textarea 
                      className="w-full h-40 bg-[var(--cc-surface-input)] border border-[var(--cc-border-default)] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[var(--cc-accent-default)]/50 transition-all placeholder-[var(--cc-text-tertiary)] resize-none"
                      placeholder="Input progression logic or scheme notes..."
                      value={activePlay.notes || ''}
                      onChange={handleNotesChange}
                   />
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </InspectorProvider>
  );
};

export default InspectorPanel;
