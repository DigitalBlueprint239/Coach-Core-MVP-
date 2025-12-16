import React from 'react';
import { usePlaybookData } from '../contexts/PlaybookDataContext';
import { Button } from './common/Button';

export const InstallListPanel: React.FC = () => {
  const { state, dispatch } = usePlaybookData();

  const handleSelectPlay = (playId: string) => {
    dispatch({ type: 'SET_ACTIVE_PLAY', payload: { playId } });
  };

  const handleNewPlay = () => {
    dispatch({ type: 'ADD_PLAY' });
  };

  return (
    <div className="flex flex-col h-full bg-[var(--cc-surface-2)] border-r border-[var(--cc-border-subtle)] w-[280px] flex-shrink-0 z-10">
      <div className="p-4 border-b border-[var(--cc-border-subtle)] h-[60px] flex items-center">
        <div>
          <h1 className="text-lg font-bold text-[var(--cc-brand-primary)] tracking-tight leading-none">Coach Core – DEV MODE TEST</h1>
          <p className="text-[10px] text-[var(--cc-text-secondary)] mt-0.5 font-medium tracking-wider">SMART PLAYBOOK MVP</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        <div className="px-2 py-2 text-xs font-bold text-[var(--cc-text-secondary)] uppercase tracking-wider">
          Play Library
        </div>
        
        {state.plays.map((play) => {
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
              <span className={isActive ? 'ml-2' : ''}>{play.name}</span>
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
          + New Play
        </Button>
      </div>
    </div>
  );
};