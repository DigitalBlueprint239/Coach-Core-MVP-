
import React from 'react';
import { usePlaybookData } from '../../contexts/PlaybookDataContext';

interface HeaderProps {
  onMenuToggle: () => void;
}

const MenuIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
);

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
);

const ShareIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
);

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { activePlay } = usePlaybookData();

  return (
    <header className="h-12 px-4 flex items-center justify-between bg-[#16161A] border-b border-white/5 z-50">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="p-2 rounded-lg hover:bg-white/5 text-[#71717A] hover:text-white transition-colors"
          aria-label="Open menu"
        >
          <MenuIcon />
        </button>
        <span className="text-white font-bold tracking-tight">COACH CORE</span>
      </div>
      
      <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
        <span className="text-white font-medium text-sm px-3 py-1 rounded-md border border-transparent hover:border-white/10 transition-colors cursor-default">
          {activePlay?.name || 'New Play'}
        </span>
      </div>
      
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-[#10B981] bg-[#10B981]/10 border border-[#10B981]/20">
          <CheckIcon />
          Synced
        </div>
        
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#22D3EE] text-[#0D0D0F] font-bold text-xs hover:bg-[#06B6D4] transition-all active:scale-95 shadow-lg shadow-cyan-900/20">
          <ShareIcon />
          Share
        </button>
      </div>
    </header>
  );
};
