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
    <CollapsibleSection id="player" title="Player" defaultOpen>
      <PropertyRow label="Position">
        <select value={player.role} onChange={(e) => onUpdate({ role: e.target.value as any })}>
          {POSITION_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.value}</option>
          ))}
        </select>
      </PropertyRow>
      <PropertyRow label="Label">
        <input type="text" value={player.label || ''} onChange={(e) => onUpdate({ label: e.target.value })} placeholder={player.role} maxLength={4} />
      </PropertyRow>
    </CollapsibleSection>
  );
};