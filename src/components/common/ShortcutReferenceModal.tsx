import React, { useEffect } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface ShortcutItem {
  keys: string[];
  description: string;
}

interface ShortcutCategory {
  title: string;
  items: ShortcutItem[];
}

const SHORTCUTS: ShortcutCategory[] = [
  {
    title: 'General',
    items: [
      { keys: ['⌘', 'Z'], description: 'Undo' },
      { keys: ['⌘', '⇧', 'Z'], description: 'Redo' },
      { keys: ['⌘', '/'], description: 'Show Shortcuts' },
      { keys: ['Esc'], description: 'Cancel / Deselect' },
    ]
  },
  {
    title: 'Drawing Tools',
    items: [
      { keys: ['V'], description: 'Select / Move' },
      { keys: ['R'], description: 'Route Tool' },
      { keys: ['B'], description: 'Block Tool' },
      { keys: ['M'], description: 'Motion Tool' },
      { keys: ['T'], description: 'Text Tool' },
      { keys: ['E'], description: 'Eraser Tool' },
    ]
  },
  {
    title: 'Canvas Control',
    items: [
      { keys: ['Space', 'Drag'], description: 'Pan Canvas' },
      { keys: ['Scroll'], description: 'Zoom In/Out' },
      { keys: ['⌘', '0'], description: 'Reset Zoom' },
      { keys: ['Delete'], description: 'Delete Selection' },
    ]
  }
];

export const ShortcutReferenceModal: React.FC<Props> = ({ isOpen, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative bg-[#1F2937] border border-gray-700 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-gray-700 flex justify-between items-center bg-[#16202E]">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
            Keyboard Shortcuts
          </h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 bg-[#1F2937]">
          {SHORTCUTS.map((category) => (
            <div key={category.title}>
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 border-b border-gray-700 pb-1">
                {category.title}
              </h3>
              <div className="space-y-3">
                {category.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="text-sm text-gray-300">{item.description}</span>
                    <div className="flex gap-1">
                      {item.keys.map((k, kIdx) => (
                        <kbd 
                          key={kIdx}
                          className="px-2 py-1 bg-gray-800 border border-gray-600 rounded-md text-xs font-mono text-gray-300 min-w-[24px] text-center shadow-sm"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 py-3 bg-[#16202E] border-t border-gray-700 text-center">
          <p className="text-[10px] text-gray-500">
            Press <span className="font-mono text-gray-400">⌘ /</span> to toggle this menu anytime
          </p>
        </div>
      </div>
    </div>
  );
};