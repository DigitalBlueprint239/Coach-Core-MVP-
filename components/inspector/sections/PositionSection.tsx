import React from 'react';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { PropertyRow } from '../components/PropertyRow';
import { Player } from '../../../types';

interface PositionSectionProps {
  player: Player;
  onUpdate: (updates: Partial<Player>) => void;
}

export const PositionSection: React.FC<PositionSectionProps> = ({ player, onUpdate }) => {
  return (
    <CollapsibleSection id="position" title="Tactical Position" defaultOpen>
      <PropertyRow label="Horizontal (Yds)">
        <input 
          type="number" 
          value={player.x} 
          onChange={(e) => onUpdate({ x: parseFloat(e.target.value) || 0 })} 
          step={0.1} 
        />
      </PropertyRow>
      <PropertyRow label="Depth (Yards)">
        <input 
          type="number" 
          value={player.yOffset} 
          onChange={(e) => onUpdate({ yOffset: parseFloat(e.target.value) || 0 })} 
          step={0.5} 
        />
      </PropertyRow>
      <div className="mt-2 px-1 text-[var(--cc-text-tertiary)]">
        <p className="text-[10px] italic">
          X: 0 is center. Left is negative yards.<br/>
          Depth: 0 is LOS. Positive is backfield.
        </p>
      </div>
    </CollapsibleSection>
  );
};