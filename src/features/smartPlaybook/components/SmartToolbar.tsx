import React from 'react';
import { THEME } from '../theme';
import { ToolType } from '../types';
import { usePlaybookData } from '../../../contexts/PlaybookDataContext';

interface Props {
  activeTool: ToolType;
  onToolChange: (tool: ToolType) => void;
}

export const SmartToolbar: React.FC<Props> = ({ activeTool, onToolChange }) => {
  const { state, dispatch } = usePlaybookData();
  
  const tools: { id: ToolType; label: string; icon: string }[] = [
    { id: 'select', label: 'Select (V)', icon: 'M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122' },
    { id: 'pen', label: 'Route (P)', icon: 'M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z' },
    { id: 'motion', label: 'Motion (M)', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
    { id: 'eraser', label: 'Eraser (E)', icon: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16' },
  ];

  const canUndo = state.history.length > 0;
  const canRedo = state.future.length > 0;

  const handleUndo = () => {
    if (canUndo) dispatch({ type: 'UNDO' });
  };

  const handleRedo = () => {
    if (canRedo) dispatch({ type: 'REDO' });
  };

  return (
    <div 
      className="flex flex-col gap-4 p-4 border-r bg-[#16202E]"
      style={{ 
        backgroundColor: THEME.colors.surface1, 
        borderColor: THEME.colors.surface2,
        width: '72px'
      }}
    >
      <div className="flex flex-col gap-2">
        {tools.map(tool => {
          const isActive = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              onClick={() => onToolChange(tool.id)}
              title={tool.label}
              className={`
                w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200
                ${isActive ? 'text-white shadow-lg' : 'text-gray-400 hover:bg-white/10 hover:text-white'}
              `}
              style={{
                backgroundColor: isActive ? THEME.colors.primary : 'transparent'
              }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tool.icon} />
              </svg>
            </button>
          );
        })}
      </div>
      
      <div className="w-full h-px bg-gray-700 my-2" />
      
      {/* Utility Tools: Undo / Redo */}
      <div className="flex flex-col gap-2">
         <button 
           onClick={handleUndo}
           disabled={!canUndo}
           className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-white disabled:opacity-[0.35] disabled:hover:bg-transparent disabled:cursor-not-allowed transition-all" 
           title="Undo (⌘Z)"
         >
            {/* Lucide Undo2 Icon */}
            <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 14 4 9l5-5"/>
              <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"/>
            </svg>
         </button>

         <button 
           onClick={handleRedo}
           disabled={!canRedo}
           className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-white disabled:opacity-[0.35] disabled:hover:bg-transparent disabled:cursor-not-allowed transition-all" 
           title="Redo (⌘⇧Z)"
         >
            {/* Lucide Redo2 Icon */}
            <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 14 5-5-5-5"/>
              <path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5v0A5.5 5.5 0 0 0 9.5 20H13"/>
            </svg>
         </button>
      </div>
    </div>
  );
};