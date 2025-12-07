import React, { useState } from 'react';
import { usePlaybookData } from '../contexts/PlaybookDataContext';

type Tab = 'Design' | 'Formation' | 'Details';

export const InspectorPanel: React.FC = () => {
  const { activePlay } = usePlaybookData();
  const [activeTab, setActiveTab] = useState<Tab>('Design');

  if (!activePlay) return <div className="w-[320px] bg-[var(--cc-surface-2)]" />;

  return (
    <div className="flex flex-col h-full bg-[var(--cc-surface-2)] border-l border-[var(--cc-border-subtle)] w-[320px] flex-shrink-0 shadow-xl z-20">
      {/* Sticky Header */}
      <div className="p-6 pb-4 bg-[var(--cc-surface-2)] z-10">
        <h2 className="text-2xl font-bold text-[var(--cc-text-primary)] leading-tight">{activePlay.name}</h2>
        <div className="flex items-center gap-2 mt-2">
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[var(--cc-surface-3)] text-[var(--cc-text-secondary)] uppercase tracking-wider border border-[var(--cc-border-subtle)]">
            Spread 2x2
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[var(--cc-surface-3)] text-[var(--cc-text-secondary)] uppercase tracking-wider border border-[var(--cc-border-subtle)]">
            Pass
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex px-6 border-b border-[var(--cc-border-subtle)] gap-6">
        {(['Design', 'Formation', 'Details'] as Tab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              pb-3 text-sm font-medium transition-colors relative
              ${activeTab === tab 
                ? 'text-[var(--cc-text-primary)]' 
                : 'text-[var(--cc-text-secondary)] hover:text-[var(--cc-text-primary)]'
              }
            `}
          >
            {tab}
            {activeTab === tab && (
              <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[var(--cc-offense)] rounded-t-full" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {activeTab === 'Design' && (
          <>
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-[var(--cc-text-secondary)] uppercase tracking-wider">Play Settings</h3>
              <div className="bg-[var(--cc-surface-3)] rounded-xl p-4 space-y-4 border border-[var(--cc-border-subtle)]">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--cc-text-primary)]">Show Defense</span>
                  <div className="w-10 h-5 bg-[var(--cc-offense)] rounded-full relative cursor-pointer">
                    <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full shadow-sm" />
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--cc-text-primary)]">Route Snap</span>
                  <div className="w-10 h-5 bg-[var(--cc-surface-1)] border border-[var(--cc-border-subtle)] rounded-full relative cursor-pointer">
                    <div className="absolute left-1 top-1 w-3 h-3 bg-[var(--cc-text-secondary)] rounded-full" />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold text-[var(--cc-text-secondary)] uppercase tracking-wider">Concept Tags</h3>
              <div className="bg-[var(--cc-surface-3)] rounded-xl p-4 border border-[var(--cc-border-subtle)]">
                 <div className="flex flex-wrap gap-2">
                    <span className="px-2 py-1 rounded-md bg-[var(--cc-surface-1)] border border-[var(--cc-border-subtle)] text-xs text-[var(--cc-text-secondary)]">Mesh</span>
                    <span className="px-2 py-1 rounded-md bg-[var(--cc-surface-1)] border border-[var(--cc-border-subtle)] text-xs text-[var(--cc-text-secondary)]">Deep Cross</span>
                    <button className="px-2 py-1 rounded-md border border-dashed border-[var(--cc-text-secondary)] text-xs text-[var(--cc-text-secondary)] hover:text-white hover:border-white transition-colors">
                      + Add Tag
                    </button>
                 </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'Formation' && (
           <div className="text-sm text-[var(--cc-text-secondary)] bg-[var(--cc-surface-3)] p-4 rounded-xl border border-[var(--cc-border-subtle)]">
             Formation adjustments coming in Phase 2.
           </div>
        )}

        {activeTab === 'Details' && (
          <div className="space-y-3">
             <h3 className="text-xs font-bold text-[var(--cc-text-secondary)] uppercase tracking-wider">Coaching Notes</h3>
             <textarea 
               className="w-full bg-[var(--cc-surface-3)] border border-[var(--cc-border-subtle)] rounded-xl p-3 text-sm text-[var(--cc-text-primary)] focus:outline-none focus:border-[var(--cc-offense)] resize-none h-32"
               placeholder="Enter detailed coaching points here..."
             />
          </div>
        )}
      </div>
    </div>
  );
};