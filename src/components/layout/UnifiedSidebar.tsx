import React from 'react';
import { usePlaybookView } from '../../contexts/PlaybookViewContext';

export const UnifiedSidebar: React.FC = () => {
  const { activePanel, setActivePanel, isSidebarOpen } = usePlaybookView();

  if (!isSidebarOpen) return null;

  const buttons = [
    { id: 'playbook', label: 'Playbook' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'install', label: 'Install' },
  ] as const;

  return (
    <div className="w-20 bg-gray-900 border-r border-gray-800 flex flex-col items-center py-6 gap-6 h-full">
      <div className="text-cyan-400 font-bold text-xl mb-4">CC</div>
      
      {buttons.map((btn) => (
        <button
          key={btn.id}
          onClick={() => setActivePanel(btn.id)}
          className={`
            w-12 h-12 rounded-xl flex items-center justify-center text-xs font-medium transition-all duration-200
            ${activePanel === btn.id 
              ? 'bg-cyan-600 text-white shadow-[0_0_15px_rgba(34,211,238,0.3)]' 
              : 'text-gray-500 hover:bg-white/5 hover:text-white'
            }
          `}
        >
          {btn.label[0]}
        </button>
      ))}
    </div>
  );
};