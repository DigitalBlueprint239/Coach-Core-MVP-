import React from 'react';
import { PlayerSection } from '../sections/PlayerSection';
import { PositionSection } from '../sections/PositionSection';
import { FieldSettingsSection } from '../sections/FieldSettingsSection';
import { ColorSettingsSection } from '../sections/ColorSettingsSection';
import { EmptyState } from '../components/EmptyState';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { RouteLibrary } from '../../routes/RouteLibrary';
import { Player, Route } from '../../../types';

interface DesignTabProps {
  selectedPlayer: Player | null;
  selectedRoute: Route | null;
  hashVariant: 'HS' | 'NCAA' | 'NFL';
  lineOfScrimmage: number;
  onPlayerUpdate: (playerId: string, updates: Partial<Player>) => void;
  onHashVariantChange: (variant: 'HS' | 'NCAA' | 'NFL') => void;
  onLineOfScrimmageChange: (yardLine: number) => void;
}

export const DesignTab: React.FC<DesignTabProps> = ({
  selectedPlayer, hashVariant, lineOfScrimmage, onPlayerUpdate, onHashVariantChange, onLineOfScrimmageChange,
}) => {
  return (
    <div className="tab-content pb-20">
      {selectedPlayer ? (
        <>
          <PlayerSection player={selectedPlayer} onUpdate={(updates) => onPlayerUpdate(selectedPlayer.id, updates)} />
          <PositionSection player={selectedPlayer} onUpdate={(updates) => onPlayerUpdate(selectedPlayer.id, updates)} />
          {selectedPlayer.side === 'offense' && (
            <CollapsibleSection id="route-library" title="Route Library" defaultOpen>
               <RouteLibrary />
            </CollapsibleSection>
          )}
        </>
      ) : (
        <EmptyState title="No Player Selected" description="Click a player on the field to edit properties" />
      )}
      <div className="my-4 border-t border-[var(--cc-border-subtle)]" />
      <ColorSettingsSection />
      <FieldSettingsSection hashVariant={hashVariant} lineOfScrimmage={lineOfScrimmage} onHashVariantChange={onHashVariantChange} onLineOfScrimmageChange={onLineOfScrimmageChange} />
    </div>
  );
};