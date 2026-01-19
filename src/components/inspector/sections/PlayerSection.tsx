
import React from 'react';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { PropertyRow } from '../components/PropertyRow';
import { POSITION_OPTIONS } from '../constants';
import { Player } from '../../../types';

interface PlayerSectionProps {
  player: Player;
  onUpdate: (updates: Partial<Player>) => void;
}

export const PlayerSection: React.FC<PlayerSectionProps> = ({ player, onUpdate }) => {
  return (
    <CollapsibleSection id="player" title="Player Bio" defaultOpen>
      <PropertyRow label="Role">
        <select 
          value={player.role} 
          onChange={(e) => onUpdate({ role: e.target.value as any, label: e.target.value })}
        >
          {POSITION_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </PropertyRow>
      <PropertyRow label="Display Tag">
        <input 
          type="text" 
          value={player.label || ''} 
          onChange={(e) => onUpdate({ label: e.target.value.toUpperCase() })} 
          placeholder={player.role} 
          maxLength={3} 
        />
      </PropertyRow>
      <div className="flex items-center justify-between px-1 mt-4">
        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Side</span>
        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${player.side === 'offense' ? 'bg-cyan-900/30 text-cyan-400' : 'bg-orange-900/30 text-orange-400'}`}>
          {player.side}
        </span>
      </div>
    </CollapsibleSection>
  );
};
