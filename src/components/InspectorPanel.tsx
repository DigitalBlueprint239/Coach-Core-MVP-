import React, { useState } from 'react';
import { usePlaybookData } from '../contexts/PlaybookDataContext';
import { usePlaybookView } from '../contexts/PlaybookViewContext';
import { Button } from './common/Button';

type Tab = 'Design' | 'Formation' | 'Details';

export const InspectorPanel: React.FC = () => {
  const { activePlay, dispatch } = usePlaybookData();
  const { selectedPlayerId } = usePlaybookView();
  const [activeTab, setActiveTab] = useState<Tab>('Design');

  const handleClearRoute = () => {
    if (activePlay && selectedPlayerId) {
      dispatch({ 
        type: 'CLEAR_PLAYER_ROUTES', 
        payload: { playId: activePlay.id, playerId: selectedPlayerId } 
      });
    }
  };

  if (!activePlay) return <div className="w-[320px] bg-[var(--cc-surface-2)] border-l border-[var(--cc-border-subtle)]" />;

  return (
    <div className="flex flex-col h-full bg-[var(--cc-surface-2)] border-l border-[var(--cc-border-subtle)] w-[320px] flex-shrink-0 shadow-xl z-20">
      {/* Sticky Header */}
      <div className="p-5 bg-[var(--cc-surface-2)] z-10 border-b border-[var(--cc-border-subtle)] h-[80px] flex flex-col justify-center">
        <h2 className="text-xl font-bold text-[var(--cc-text-primary)] leading-tight truncate">{activePlay.name}</h2>
        <div className="flex items-center gap-2 mt-2">
          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[var(--cc-surface-3)] text-[var(--cc-text-secondary)] uppercase tracking-wider border border-[var(--cc-border-subtle)]">
            Spread 2x2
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
                  <div className="w-8 h-4 bg-[var(--cc-brand-primary)] rounded-full relative cursor-pointer opacity-100">
                    <div className="absolute right-0.5 top-0.5 w-3 h-3 bg-white rounded-full shadow-sm" />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'Formation' && (
           <div className="text-sm text-[var(--cc-text-secondary)] bg-[var(--cc-surface-3)] p-4 rounded-lg border border-[var(--cc-border-subtle)] text-center italic">
             Formation editor disabled in MVP.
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
