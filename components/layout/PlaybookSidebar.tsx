
import React, { useState } from 'react';
import { usePlaybookData } from '../../contexts/PlaybookDataContext';

interface PlaybookSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg className={`transition-transform duration-200 ${open ? 'rotate-0' : '-rotate-90'}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
);

const FolderIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
);

const FileIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><polyline points="13 2 13 9 20 9"></polyline></svg>
);

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
);

export const PlaybookSidebar: React.FC<PlaybookSidebarProps> = ({ isOpen, onToggle }) => {
  const { state, dispatch } = usePlaybookData();
  const [folderOpen, setFolderOpen] = useState(true);

  if (!isOpen) return null;

  return (
    <aside className="w-64 h-full bg-[#16161A] border-r border-white/5 flex flex-col z-40">
      <div className="h-12 px-4 flex items-center justify-between border-b border-white/5">
        <span className="text-white font-semibold text-xs uppercase tracking-widest opacity-60">Playbook</span>
        <button onClick={onToggle} className="p-1 rounded hover:bg-white/5 text-[#71717A]">
           <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
        <div className="mb-2">
          <button
            onClick={() => setFolderOpen(!folderOpen)}
            className="w-full flex items-center gap-2 px-2 py-2 rounded-md text-[#A1A1AA] hover:text-white hover:bg-white/5 transition-colors text-sm font-medium"
          >
            <ChevronIcon open={folderOpen} />
            <FolderIcon />
            <span className="truncate">Active Install</span>
          </button>
          
          {folderOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {state.plays.map(play => (
                <button
                  key={play.id}
                  onClick={() => dispatch({ type: 'SET_ACTIVE_PLAY', payload: { playId: play.id } })}
                  className={`w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm transition-colors ${
                    state.activePlayId === play.id 
                      ? 'bg-[#22D3EE]/10 text-[#22D3EE] font-bold' 
                      : 'text-[#71717A] hover:text-[#A1A1AA] hover:bg-white/5'
                  }`}
                >
                  <FileIcon />
                  <span className="truncate">{play.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-3 border-t border-white/5">
        <button 
          onClick={() => dispatch({ type: 'ADD_PLAY' })}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#202028] text-white font-bold text-xs hover:bg-[#282830] transition-all border border-white/5"
        >
          <PlusIcon />
          New Play
        </button>
      </div>
    </aside>
  );
};
