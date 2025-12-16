import React, { useState, useEffect } from 'react';
import { THEME } from './theme';
import { SmartToolbar } from './components/SmartToolbar';
import { SmartInspector } from './components/SmartInspector';
import { KonvaFieldCanvas } from './canvas/KonvaFieldCanvas'; // Updated import
import { ToolType } from './types';
import { InstallListPanel } from '../../components/InstallListPanel';
import { usePlaybookView } from '../../contexts/PlaybookViewContext';
import { ShortcutReferenceModal } from '../../components/common/ShortcutReferenceModal';
import { ConceptHUD } from './components/ConceptHUD';

export const SmartPlaybookLayout: React.FC = () => {
  console.log("SmartPlaybookLayout: Rendering...");
  
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [showShortcuts, setShowShortcuts] = useState(false);
  const { setInteractionMode } = usePlaybookView();

  // Sync Toolbar state with Global Context
  useEffect(() => {
    if (activeTool === 'select') {
        setInteractionMode('select');
    } else if (activeTool === 'pen') {
        setInteractionMode('drawRoute');
    }
  }, [activeTool, setInteractionMode]);

  // Global Key Listener for Shortcut Modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle shortcuts with Cmd + / or Cmd + ? (Shift + /)
      if ((e.metaKey || e.ctrlKey) && (e.key === '/' || e.key === '?')) {
        e.preventDefault();
        setShowShortcuts(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div 
      className="flex w-screen h-screen overflow-hidden"
      style={{ backgroundColor: THEME.colors.background, color: THEME.colors.text.primary }}
    >
      {/* Shortcut Modal */}
      <ShortcutReferenceModal isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />

      {/* Left: Legacy Install Panel (reused) */}
      <div className="flex-shrink-0 h-full z-10">
        <InstallListPanel />
      </div>

      {/* Middle: Toolbelt + Canvas */}
      <div className="flex flex-1 min-w-0 min-h-0">
        {/* Toolbelt */}
        <SmartToolbar activeTool={activeTool} onToolChange={setActiveTool} />
        
        {/* Canvas Area */}
        <div className="flex-1 relative bg-black flex flex-col min-w-0 min-h-0">
            {/* Top Bar (Stub) */}
            <div className="h-12 border-b border-gray-800 flex items-center px-4 justify-between flex-shrink-0" style={{ backgroundColor: THEME.colors.surface1 }}>
               <div className="flex items-center gap-2">
                 <span className="text-sm font-bold text-gray-400">Smart Playbook</span>
                 <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-900 text-blue-200">BETA</span>
               </div>
               <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setShowShortcuts(true)}
                    className="text-xs text-gray-500 hover:text-white flex items-center gap-1 transition-colors"
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Shortcuts (⌘/)
                  </button>
                  <div className="text-xs text-gray-500">v2.1.0 (Konva Engine)</div>
               </div>
            </div>

            {/* Canvas */}
            <div className="flex-1 relative overflow-hidden min-h-0 bg-[#0F1419]">
               <ConceptHUD />
               <KonvaFieldCanvas />
            </div>
        </div>
      </div>

      {/* Right: Inspector */}
      <div className="flex-shrink-0 h-full z-20">
        <SmartInspector />
      </div>
    </div>
  );
};