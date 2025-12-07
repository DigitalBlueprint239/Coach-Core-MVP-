import React from 'react';
import { useUI } from '../../contexts/UIContext';

export const UnifiedSidebar: React.FC = () => {
  const { activePanel, setActivePanel, isSidebarOpen } = useUI();

  if (!isSidebarOpen) return null;

  const buttons = [
    { id: 'playbook', label: 'Playbook' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'install', label: 'Install' },
  ] as const;

  return (
    <div className="w-20 bg-gray-900 border-r border-gray-800 flex flex-col items-center py-6 gap-6 h-full">
      <div className="text-blue-500 font-bold text-xl mb-4">CC</div>
      
      {buttons.map((btn) => (
        <button
          key={btn.id}
          onClick={() => setActivePanel(btn.id)}
          className={`
            w-12 h-12 rounded-xl flex items-center justify-center text-xs font-medium transition-colors
            ${activePanel === btn.id ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}
          `}
        >
          {/* Icons would go here, using first letter for skeleton */}
          {btn.label[0]}
        </button>
      ))}
    </div>
  );
};