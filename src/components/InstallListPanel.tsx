import React, { useState, useMemo } from 'react';
import { usePlaybookData } from '../contexts/PlaybookDataContext';
import { Button } from './common/Button';

export const InstallListPanel: React.FC = () => {
  const { state, dispatch } = usePlaybookData();
  const [search, setSearch] = useState('');

  const handleSelectPlay = (playId: string) => {
    dispatch({ type: 'SET_ACTIVE_PLAY', payload: { playId } });
  };

  const handleNewPlay = () => {
    dispatch({ 
      type: 'ADD_PLAY', 
      payload: { 
        name: `New Play ${state.plays.length + 1}`, 
        formationId: 'gun_doubles_right' 
      } 
    });
  };

  const filteredPlays = useMemo(() => {
    const term = search.toLowerCase();
    return state.plays.filter(p => 
      p.name.toLowerCase().includes(term) || 
      p.coreConcepts?.some(c => c.toLowerCase().includes(term)) ||
      p.tags?.some(t => t.toLowerCase().includes(term))
    );
  }, [state.plays, search]);

  return (
    <div className="flex flex-col h-full bg-[var(--cc-surface-2)] border-r border-[var(--cc-border-subtle)] w-[280px] flex-shrink-0 z-10">
      <div className="p-4 border-b border-[var(--cc-border-subtle)] h-[60px] flex items-center">
        <div>
          <h1 className="text-lg font-bold text-[var(--cc-brand-primary)] tracking-tight leading-none">Coach Core</h1>
          <p className="text-[10px] text-[var(--cc-text-secondary)] mt-0.5 font-medium tracking-wider">WAR ROOM COLLAB</p>
        </div>
      </div>

      {/* Semantic Search Bar */}
      <div className="p-3">
        <div className="relative">
          <input
            type="text"
            placeholder="Search concepts or tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[var(--cc-surface-3)] border border-[var(--cc-border-subtle)] rounded-lg py-2 px-3 pl-9 text-xs text-white focus:outline-none focus:border-[var(--cc-brand-primary)] transition-all"
          />
          <svg className="w-4 h-4 absolute left-3 top-2.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 pt-0 space-y-1 custom-scrollbar">
        <div className="px-2 py-2 text-xs font-bold text-[var(--cc-text-secondary)] uppercase tracking-wider flex justify-between">
          <span>Scheme Library</span>
          <span className="opacity-50">{filteredPlays.length}</span>
        </div>
        
        {filteredPlays.map((play) => {
          const isActive = state.activePlayId === play.id;
          return (
            <button
              key={play.id}
              onClick={() => handleSelectPlay(play.id)}
              className={`
                w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200 relative group
                ${isActive 
                  ? 'bg-[var(--cc-surface-3)] text-white font-medium shadow-sm ring-1 ring-[var(--cc-border-subtle)]' 
                  : 'text-[var(--cc-text-secondary)] hover:bg-white/5 hover:text-[var(--cc-text-primary)]'
                }
              `}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-[var(--cc-brand-primary)] rounded-r-full" />
              )}
              <div className={isActive ? 'ml-2' : ''}>
                <div className="font-bold truncate">{play.name}</div>
                {play.coreConcepts && play.coreConcepts.length > 0 && (
                   <div className="flex gap-1 mt-1">
                     {play.coreConcepts.slice(0, 2).map(c => (
                       <span key={c} className="text-[8px] px-1 rounded bg-blue-900/30 text-blue-400 border border-blue-400/20 uppercase font-black">{c}</span>
                     ))}
                   </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-[var(--cc-border-subtle)] bg-[var(--cc-surface-2)]">
        <Button 
          variant="primary" 
          className="w-full"
          onClick={handleNewPlay}
        >
          + Create New Scheme
        </Button>
      </div>
    </div>
  );
};