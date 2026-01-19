import React from 'react';
import { usePlaybookView } from '../contexts/PlaybookViewContext';
import { usePlaybookData } from '../contexts/PlaybookDataContext';
import { IconButton } from './common/IconButton';

export const Toolbelt: React.FC = () => {
  const { interactionMode, setInteractionMode } = usePlaybookView();
  const { state, dispatch } = usePlaybookData();

  const canUndo = state.history.length > 0;
  const canRedo = state.future.length > 0;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-8 flex justify-center z-50">
      <div 
        className="pointer-events-auto flex items-center gap-4 px-4 py-2 rounded-2xl bg-[#1E293B]/90 border border-gray-700 shadow-2xl backdrop-blur-md"
      >
        
        {/* Main Tools */}
        <div className="flex items-center gap-2">
          <IconButton
            active={interactionMode === 'select'}
            onClick={() => setInteractionMode('select')}
            tooltip="Select & Move (V)"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
            </svg>
          </IconButton>

          <IconButton
            // Fixed: changed 'drawRoute' to 'route'
            active={interactionMode === 'route'}
            onClick={() => setInteractionMode('route')}
            tooltip="Draw Route (R)"
          >
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </IconButton>
        </div>

        {/* Separator */}
        <div className="w-px h-8 bg-gray-600/50" />

        {/* Actions */}
        <div className="flex items-center gap-2">
           <IconButton 
             disabled={!canUndo} 
             onClick={() => dispatch({ type: 'UNDO' })}
             tooltip="Undo (Cmd+Z)"
           >
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
             </svg>
          </IconButton>
          
           <IconButton 
             disabled={!canRedo} 
             onClick={() => dispatch({ type: 'REDO' })}
             tooltip="Redo (Cmd+Shift+Z)"
           >
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
             </svg>
          </IconButton>
        </div>

      </div>
    </div>
  );
};