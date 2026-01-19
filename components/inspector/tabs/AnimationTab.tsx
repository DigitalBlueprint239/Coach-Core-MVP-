import React from 'react';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { PropertyRow } from '../components/PropertyRow';

export const AnimationTab: React.FC = () => {
  return (
    <div className="tab-content">
      <CollapsibleSection id="timing" title="Timing" defaultOpen>
        <PropertyRow label="Duration">
          <input type="number" defaultValue={3} step={0.5} min={1} max={10} />
        </PropertyRow>
        <PropertyRow label="Speed">
          <select defaultValue="1">
            <option value="0.5">0.5x</option>
            <option value="1">1x</option>
            <option value="1.5">1.5x</option>
            <option value="2">2x</option>
          </select>
        </PropertyRow>
      </CollapsibleSection>
    </div>
  );
};