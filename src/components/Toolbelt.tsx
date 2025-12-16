/**
 * @deprecated REPLACED BY src/features/smartPlaybook/components/SmartToolbar.tsx
 * Do not make new changes here. Logic has been ported to the V2 toolbar.
 */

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
        className="pointer-events-auto flex items-center justify-between px-2 rounded-2xl bg-[var(--cc-surface-3)] border border-[var(--cc-border-subtle)] shadow-2xl shadow-black/50 backdrop-blur-md"
        style={{ width: '400px', height: '52px' }}
      >
        
        {/* Main Tools */}
        <div className="flex items-center gap-1">
          <IconButton
            active={interactionMode === 'select'}
            onClick={() => setInteractionMode('select')}
            tooltip="Select (V)"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
            </svg>
          </IconButton>

          <IconButton disabled tooltip="Player (P) - Coming Soon">
             <span className="font-bold text-sm">P</span>
          </IconButton>

          <IconButton
            active={interactionMode === 'drawRoute'}
            onClick={() => setInteractionMode('drawRoute')}
            tooltip="Route (R) / Draw (D)"
          >
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </IconButton>

          <IconButton disabled tooltip="Text (T) - Coming Soon">
             <span className="font-bold text-sm">T</span>
          </IconButton>

           <IconButton disabled tooltip="Eraser (E) - Coming Soon">
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
             </svg>
          </IconButton>
        </div>

        {/* Separator */}
        <div className="w-px h-6 bg-[var(--cc-border-subtle)] mx-1" />

        {/* Actions */}
        <div className="flex items-center gap-1">
           <IconButton 
             disabled={!canUndo}
             tooltip="Undo (Cmd+Z)"
             onClick={() => dispatch({ type: 'UNDO' })}
           >
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
             </svg>
          </IconButton>
          
           <IconButton 
             disabled={!canRedo}
             tooltip="Redo (Cmd+Shift+Z)"
             onClick={() => dispatch({ type: 'REDO' })}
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