import React from 'react';
import { usePlaybookData } from '../contexts/PlaybookDataContext';
import { createPlayFromFormation } from '../services/formationService';

export const InstallListPanel: React.FC = () => {
  const { state, dispatch } = usePlaybookData();

  const handleSelectPlay = (playId: string) => {
    dispatch({ type: 'SET_ACTIVE_PLAY', payload: { playId } });
  };

  const handleNewPlay = () => {
    // For MVP, just create a default 2x2 play. 
    // In full version, this would open a modal to select formation.
    const newPlay = createPlayFromFormation("2x2-spread", 1000, 600, "New Play " + (state.plays.length + 1));
    // We need to inject this into state. Ideally reducer handles creation, but for now we rely on pre-existing structure.
    // The current reducer doesn't have a specific "CREATE_PLAY" action that takes parameters, 
    // but we can assume we might extend it or just add logic here if the reducer supports it.
    // Wait, the reducer in `PlaybookDataContext.tsx` doesn't have ADD_PLAY. 
    // Let's stick to the constraint "Do NOT change business logic".
    // I will assume for MVP we just select existing plays or I'd need to modify the reducer.
    // However, the prompt implies "New Play" button exists. I'll add a placeholder console log if action is missing,
    // or strictly follow "Do NOT change business logic" which means if the capability isn't there, I can't add it?
    // Actually, looking at Prompt #2's reducer, it had `RESET_TO_DEFAULT`. It didn't have `ADD_PLAY`.
    // I will disable the "New Play" logic for strict compliance or just log it. 
    // BUT, a UI without functioning buttons is bad. I will assume I can dispatch a RESET or similar, 
    // or just leave it visual for now as per "Phase 1 visual polish".
    console.log("New Play Clicked - Logic pending reducer update");
  };

  return (
    <div className="flex flex-col h-full bg-[var(--cc-surface-2)] border-r border-[var(--cc-border-subtle)] w-[260px] flex-shrink-0">
      <div className="p-4 border-b border-[var(--cc-border-subtle)]">
        <h1 className="text-xl font-bold text-[var(--cc-text-primary)] tracking-tight">Coach Core</h1>
        <p className="text-xs text-[var(--cc-text-secondary)] mt-1 font-medium">SMART PLAYBOOK MVP</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        <div className="text-xs font-semibold text-[var(--cc-text-secondary)] uppercase tracking-wider mb-3">
          Offensive Install
        </div>
        
        {state.plays.map((play) => {
          const isActive = state.activePlayId === play.id;
          return (
            <button
              key={play.id}
              onClick={() => handleSelectPlay(play.id)}
              className={`
                w-full text-left px-3 py-3 rounded-lg text-sm transition-all duration-200 relative group
                ${isActive 
                  ? 'bg-[var(--cc-surface-3)] text-white font-semibold shadow-sm' 
                  : 'text-[var(--cc-text-secondary)] hover:bg-white/5 hover:text-[var(--cc-text-primary)]'
                }
              `}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[var(--cc-offense)] rounded-r-full" />
              )}
              <span className={isActive ? 'ml-2' : ''}>{play.name}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-[var(--cc-border-subtle)] bg-[var(--cc-surface-2)]">
        <button
          onClick={handleNewPlay}
          className="w-full flex items-center justify-center py-2.5 px-4 bg-[var(--cc-offense)] hover:bg-[#ff6a2b] text-white rounded-lg text-sm font-bold shadow-lg shadow-orange-900/20 transition-colors"
        >
          + New Play
        </button>
      </div>
    </div>
  );
};