import React from 'react';

interface PlayerColorSettingsProps {
  usePositionColors: boolean;
  onTogglePositionColors: (enabled: boolean) => void;
  defaultColor: string;
  onDefaultColorChange: (color: string) => void;
}

// Preset color options
const COLOR_PRESETS = [
  { color: '#3b82f6', label: 'Blue' },
  { color: '#22c55e', label: 'Green' },
  { color: '#ef4444', label: 'Red' },
  { color: '#f59e0b', label: 'Amber' },
  { color: '#8b5cf6', label: 'Purple' },
  { color: '#06b6d4', label: 'Cyan' },
  { color: '#6b7280', label: 'Gray' },
];

export const PlayerColorSettings: React.FC<PlayerColorSettingsProps> = ({
  usePositionColors,
  onTogglePositionColors,
  defaultColor,
  onDefaultColorChange,
}) => {
  return (
    <div className="player-color-settings space-y-3">
      <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">
        Player Colors
      </label>
      
      {/* Position Colors Toggle */}
      <div className="flex items-center justify-between p-2 bg-gray-800 rounded-lg border border-gray-700">
        <span className="text-sm font-medium text-gray-300">Color by position</span>
        <button
          onClick={() => onTogglePositionColors(!usePositionColors)}
          className={`
            relative inline-flex h-5 w-9 items-center rounded-full
            transition-colors duration-200 focus:outline-none
            ${usePositionColors ? 'bg-blue-600' : 'bg-gray-600'}
          `}
        >
          <span
            className={`
              inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm
              transition-transform duration-200
              ${usePositionColors ? 'translate-x-4' : 'translate-x-1'}
            `}
          />
        </button>
      </div>
      
      {/* Default Color Picker (only show when position colors disabled) */}
      {!usePositionColors && (
        <div className="space-y-2 p-2 bg-gray-800 rounded-lg border border-gray-700">
          <span className="text-xs font-medium text-gray-400">Default Color</span>
          <div className="flex flex-wrap gap-2">
            {COLOR_PRESETS.map((preset) => (
              <button
                key={preset.color}
                onClick={() => onDefaultColorChange(preset.color)}
                className={`
                  w-6 h-6 rounded-full border-2 transition-all
                  ${defaultColor === preset.color 
                    ? 'border-white scale-110 shadow-md' 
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
      
      {/* Info text */}
      <p className="text-[10px] text-gray-500 italic px-1">
        {usePositionColors 
          ? 'QB=Red, RB=Green, WR=Blue, TE=Amber, OL=Gray'
          : 'Unified color for offense'
        }
      </p>
    </div>
  );
};