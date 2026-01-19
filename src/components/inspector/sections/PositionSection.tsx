import React from 'react';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { PropertyRow } from '../components/PropertyRow';
import { Player, FieldPosition } from '../../../types';
import { clampToField } from '../../../utils/CoordinateConverter';

interface PositionSectionProps {
  player: Player;
  onUpdate: (updates: Partial<Player>) => void;
}

export const PositionSection: React.FC<PositionSectionProps> = ({ player, onUpdate }) => {
  const currentFieldPos = player.fieldPosition;

  const handleYardChange = (key: keyof FieldPosition, value: string) => {
    const num = parseFloat(value) || 0;
    const nextFieldPos = clampToField(
      key === 'fieldX' ? num : currentFieldPos.fieldX,
      key === 'fieldY' ? num : currentFieldPos.fieldY
    );
    
    onUpdate({ 
      fieldPosition: nextFieldPos
    });
  };

  return (
    <CollapsibleSection id="position" title="Tactical Position" defaultOpen>
      <PropertyRow label="Field X (Yds)">
        <input 
          type="number" 
          value={currentFieldPos.fieldX.toFixed(1)} 
          onChange={(e) => handleYardChange('fieldX', e.target.value)} 
          step={0.1} 
        />
      </PropertyRow>
      <PropertyRow label="Field Y (Yds)">
        <input 
          type="number" 
          value={currentFieldPos.fieldY.toFixed(1)} 
          onChange={(e) => handleYardChange('fieldY', e.target.value)} 
          step={0.1} 
        />
      </PropertyRow>
      
      <div className="mt-2 px-1 text-[var(--cc-text-tertiary)]">
        <p className="text-[10px] italic">
          X: 0 is center. Neg is Left.<br/>
          Y: 0 is LOS. Neg is Downfield.
        </p>
      </div>
    </CollapsibleSection>
  );
};