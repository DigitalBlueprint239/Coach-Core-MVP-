
import React, { useState } from 'react';
import { usePlaybookData } from '../../contexts/PlaybookDataContext';
import { usePlaybookView } from '../../contexts/PlaybookViewContext';
import { formationCatalog } from '../../services/formationCatalog';

type Tab = 'design' | 'formation' | 'details';

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg className={`transition-transform duration-200 ${open ? 'rotate-0' : '-rotate-90'}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
);

export const InspectorPanel: React.FC = () => {
  const { activePlay, dispatch } = usePlaybookData();
  const { selectedPlayerId, setSelectedPlayerId, showDefensePlayers, toggleDefense } = usePlaybookView();
  const [activeTab, setActiveTab] = useState<Tab>('design');

  if (!activePlay) return null;

  return (
    <aside className="w-80 h-full flex flex-col bg-[#16161A] border-l border-white/5 z-40">
      <div className="h-12 px-4 flex items-center justify-between border-b border-white/5">
        <span className="text-white font-bold text-xs uppercase tracking-widest">Inspector</span>
        <button onClick={() => setSelectedPlayerId(null)} className="p-1 rounded hover:bg-white/5 text-[#71717A]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <div className="flex border-b border-white/5">
        {(['design', 'formation', 'details'] as Tab[]).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 text-[11px] font-bold uppercase tracking-widest transition-colors relative ${
              activeTab === tab ? 'text-[#22D3EE]' : 'text-[#71717A] hover:text-[#A1A1AA]'
            }`}
          >
            {tab}
            {activeTab === tab && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#22D3EE]" />}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {activeTab === 'design' && (
          <div className="space-y-4">
            {selectedPlayerId ? (
              <>
                <CollapsibleSection title="Player Properties" defaultOpen>
                  <div className="space-y-3">
                    <PropertyRow label="Player ID" value={selectedPlayerId.split('-')[0]} />
                    <button 
                      onClick={() => dispatch({ type: 'CLEAR_PLAYER_ROUTES', payload: { playId: activePlay.id, playerId: selectedPlayerId } })}
                      className="w-full py-2 rounded-lg bg-[#EF4444]/10 text-[#EF4444] text-[11px] font-bold uppercase border border-[#EF4444]/20 hover:bg-[#EF4444]/20 transition-all"
                    >
                      Clear Route
                    </button>
                  </div>
                </CollapsibleSection>
                <CollapsibleSection title="Routes">
                  <div className="text-[#71717A] text-xs italic py-2 text-center">Route selection library arriving soon...</div>
                </CollapsibleSection>
              </>
            ) : (
              <div className="py-12 px-6 text-center">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 text-[#71717A]">
                   <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                </div>
                <p className="text-[#71717A] text-sm">Select a player on the field to see properties and routes.</p>
              </div>
            )}
            
            <CollapsibleSection title="Display Settings">
              <div className="flex items-center justify-between py-1">
                <span className="text-[#A1A1AA] text-xs font-medium">Show Defense</span>
                <button 
                  onClick={toggleDefense}
                  className={`w-8 h-4 rounded-full relative transition-colors ${showDefensePlayers ? 'bg-[#22D3EE]' : 'bg-[#52525B]'}`}
                >
                  <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${showDefensePlayers ? 'right-0.5' : 'left-0.5'}`} />
                </button>
              </div>
            </CollapsibleSection>
          </div>
        )}

        {activeTab === 'formation' && (
          <div className="space-y-4">
             <CollapsibleSection title="Hash Placement" defaultOpen>
               <div className="flex p-1 bg-white/5 rounded-lg border border-white/5">
                 {['left', 'middle', 'right'].map(h => (
                   <button 
                    key={h} 
                    onClick={() => dispatch({ type: 'SET_HASH', payload: { playId: activePlay.id, hash: h as any } })}
                    className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${
                     activePlay.hashPosition === h ? 'bg-[#22D3EE] text-[#0D0D0F]' : 'text-[#71717A] hover:text-white'
                    }`}
                   >
                     {h[0]}
                   </button>
                 ))}
               </div>
             </CollapsibleSection>
             <CollapsibleSection title="All Formations" defaultOpen>
               <div className="grid grid-cols-1 gap-1">
                  {formationCatalog.map(f => (
                    <button
                      key={f.id}
                      onClick={() => dispatch({ type: 'APPLY_FORMATION', payload: { playId: activePlay.id, formationId: f.id } })}
                      className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                        activePlay.formationId === f.id ? 'bg-[#22D3EE]/10 text-[#22D3EE] border border-[#22D3EE]/20' : 'text-[#71717A] hover:bg-white/5 hover:text-[#A1A1AA]'
                      }`}
                    >
                      {f.name}
                    </button>
                  ))}
               </div>
             </CollapsibleSection>
          </div>
        )}

        {activeTab === 'details' && (
          <div className="space-y-5 animate-in">
             <div className="space-y-2">
               <label className="text-[#71717A] text-[10px] font-bold uppercase tracking-widest">Play Name</label>
               <input 
                 type="text" 
                 value={activePlay.name}
                 className="w-full bg-[#202028] border border-white/5 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-[#22D3EE]/50 transition-all"
               />
             </div>
             <div className="space-y-2">
               <label className="text-[#71717A] text-[10px] font-bold uppercase tracking-widest">Coaching Notes</label>
               <textarea 
                 rows={6}
                 className="w-full bg-[#202028] border border-white/5 rounded-lg p-3 text-sm text-white resize-none focus:outline-none focus:border-[#22D3EE]/50 transition-all placeholder-[#52525B]"
                 placeholder="Explain the progression..."
               />
             </div>
          </div>
        )}
      </div>
    </aside>
  );
};

const CollapsibleSection: React.FC<{ title: string; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-white/5 rounded-xl overflow-hidden bg-[#202028]/40">
      <button 
        onClick={() => setOpen(!open)}
        className="w-full px-4 py-3 flex items-center justify-between bg-[#202028] hover:bg-[#282830] transition-colors"
      >
        <span className="text-white text-[11px] font-bold uppercase tracking-wider">{title}</span>
        <ChevronIcon open={open} />
      </button>
      {open && <div className="p-4 border-t border-white/5 animate-in">{children}</div>}
    </div>
  );
};

const PropertyRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex items-center justify-between text-xs py-1">
    <span className="text-[#71717A]">{label}</span>
    <span className="text-[#A1A1AA] font-mono">{value}</span>
  </div>
);
