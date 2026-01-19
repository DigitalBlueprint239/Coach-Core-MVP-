import React from 'react';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { usePlaybookView } from '../../../contexts/PlaybookViewContext';

// Standard Tailwind colors for presets
const COLOR_PRESETS = [
  { color: '#22D3EE', label: 'Cyan' }, // Brand
  { color: '#3b82f6', label: 'Blue' },
  { color: '#22c55e', label: 'Green' },
  { color: '#ef4444', label: 'Red' },
  { color: '#f59e0b', label: 'Amber' },
  { color: '#a855f7', label: 'Purple' },
  { color: '#ffffff', label: 'White' },
];

export const ColorSettingsSection: React.FC = () => {
  const { 
    usePositionColors, 
    setUsePositionColors, 
    defaultPlayerColor, 
    setDefaultPlayerColor 
  } = usePlaybookView();

  return (
    <CollapsibleSection id="appearance" title="Appearance" defaultOpen>
      <div className="py-2">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs text-gray-400 font-medium">Position Colors</span>
          <button
            onClick={() => setUsePositionColors(!usePositionColors)}
            className={`
              relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 focus:outline-none
              ${usePositionColors ? 'bg-[var(--cc-brand-primary)]' : 'bg-gray-700'}
            `}
          >
            <span
              className={`
                inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform duration-200
                ${usePositionColors ? 'translate-x-4' : 'translate-x-1'}
              `}
            />
          </button>
        </div>

        {!usePositionColors && (
          <div className="space-y-2">
            <span className="text-xs text-gray-400 font-medium">Default Color</span>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.color}
                  onClick={() => setDefaultPlayerColor(preset.color)}
                  className={`
                    w-6 h-6 rounded-full border-2 transition-all
                    ${defaultPlayerColor === preset.color 
                      ? 'border-white scale-110 shadow-lg shadow-white/10' 
                      : 'border-transparent hover:border-gray-500'
                    }
                  `}
                  style={{ backgroundColor: preset.color }}
                  title={preset.label}
                />
              ))}
            </div>
          </div>
        )}
        
        {usePositionColors && (
           <div className="text-[10px] text-gray-500 italic mt-2 bg-black/20 p-2 rounded border border-white/5">
             Automatic coloring: <span className="text-red-400">QB</span>, <span className="text-emerald-400">RB</span>, <span className="text-amber-400">TE</span>, <span className="text-blue-400">WR</span>, <span className="text-gray-400">OL</span>
           </div>
        )}
      </div>
    </CollapsibleSection>
  );
};