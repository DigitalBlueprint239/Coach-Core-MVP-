
import React, { useState } from 'react';
import { usePlaybookView, InteractionMode } from '../../contexts/PlaybookViewContext';
import { usePlaybookData } from '../../contexts/PlaybookDataContext';

const SelectIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z"></path><path d="M13 13l6 6"></path></svg>
);

const PencilIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
);

const EraserIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 20H7L3 16C2.5 15.5 2.5 14.5 3 14L14 3C14.5 2.5 15.5 2.5 16 3L21 8C21.5 8.5 21.5 9.5 21 10L10 21"></path><path d="M6 11L13 18"></path></svg>
);

const UndoIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 14L4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>
);

const RedoIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 14l5-5-5-5"></path><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5v0A5.5 5.5 0 0 0 9.5 20H13"></path></svg>
);

const MoreIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>
);

export const Toolbar: React.FC = () => {
  const { interactionMode, setInteractionMode } = usePlaybookView();
  const { state, dispatch } = usePlaybookData();
  const [showMore, setShowMore] = useState(false);

  const canUndo = state.history.length > 0;
  const canRedo = state.future.length > 0;

  return (
    <div className="h-16 px-6 flex items-center justify-between bg-[#16161A]/95 backdrop-blur-xl border-t border-white/5 z-50">
      <div className="flex items-center gap-1.5">
        <ToolButton
          icon={<SelectIcon />}
          label="Select"
          shortcut="V"
          isActive={interactionMode === 'select'}
          onClick={() => setInteractionMode('select')}
        />
        <ToolButton
          icon={<PencilIcon />}
          label="Route"
          shortcut="R"
          isActive={interactionMode === 'route'}
          onClick={() => setInteractionMode('route')}
        />
        <ToolButton
          icon={<EraserIcon />}
          label="Erase"
          shortcut="E"
          isActive={interactionMode === 'eraser'}
          onClick={() => setInteractionMode('eraser')}
        />
      </div>

      <div className="flex items-center gap-1.5">
        <ToolButton
          icon={<UndoIcon />}
          label="Undo"
          shortcut="⌘Z"
          isActive={false}
          disabled={!canUndo}
          onClick={() => dispatch({ type: 'UNDO' })}
        />
        <ToolButton
          icon={<RedoIcon />}
          label="Redo"
          shortcut="⌘⇧Z"
          isActive={false}
          disabled={!canRedo}
          onClick={() => dispatch({ type: 'REDO' })}
        />
        <div className="w-px h-8 bg-white/5 mx-2" />
        <ToolButton
          icon={<MoreIcon />}
          label="More"
          isActive={showMore}
          onClick={() => setShowMore(!showMore)}
        />
      </div>
    </div>
  );
};

interface ToolButtonProps {
  icon: React.ReactNode;
  label: string;
  shortcut?: string;
  isActive: boolean;
  onClick: () => void;
  disabled?: boolean;
}

const ToolButton: React.FC<ToolButtonProps> = ({ icon, label, shortcut, isActive, onClick, disabled = false }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`
      relative group flex items-center justify-center
      w-12 h-12 rounded-xl transition-all
      ${disabled 
        ? 'text-[#52525B] cursor-not-allowed opacity-40' 
        : isActive
          ? 'bg-[#22D3EE]/20 text-[#22D3EE] shadow-[0_0_20px_rgba(34,211,238,0.15)]'
          : 'text-[#71717A] hover:text-white hover:bg-white/5'
      }
    `}
  >
    {icon}
    <div className="absolute bottom-full mb-3 px-2 py-1 bg-[#252530] text-white text-[10px] font-bold rounded-md shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap border border-white/10 uppercase tracking-widest">
      {label} {shortcut && <span className="ml-1 text-[#71717A]">{shortcut}</span>}
    </div>
  </button>
);
