import React from 'react';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { PropertyRow } from '../components/PropertyRow';

export const AnimationTab: React.FC = () => {
  return (
    <div className="tab-content">
      <CollapsibleSection id="timing" title="Global Timing" defaultOpen>
        <PropertyRow label="Drop Timing" tooltip="Overall length of the passing play in seconds">
          <select defaultValue="3.5">
            <option value="2.0">3-Step (Quick)</option>
            <option value="3.5">5-Step (Intermediate)</option>
            <option value="5.0">7-Step (Deep)</option>
          </select>
        </PropertyRow>
        <PropertyRow label="Playback Speed">
          <select defaultValue="1">
            <option value="0.5">Slow (0.5x)</option>
            <option value="1">Normal (1x)</option>
            <option value="1.5">Fast (1.5x)</option>
            <option value="2">Pro Pace (2x)</option>
          </select>
        </PropertyRow>
      </CollapsibleSection>

      <CollapsibleSection id="playback" title="Simulator Controls">
         <div className="p-1 space-y-3">
            <div className="bg-[var(--cc-surface-input)] p-3 rounded-xl border border-[var(--cc-border-default)]">
               <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] text-[var(--cc-text-tertiary)] font-bold uppercase">Simulation Frame</span>
                  <span className="text-xs font-mono text-[var(--cc-accent-default)]">0.0s</span>
               </div>
               <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
                  <div className="h-full w-0 bg-[var(--cc-accent-default)] shadow-[0_0_8px_var(--cc-accent-default)]" />
               </div>
            </div>
            <p className="text-[10px] text-[var(--cc-text-tertiary)] italic px-1">
              Use Space to toggle playback and arrow keys for frame-by-frame scrubbing.
            </p>
         </div>
      </CollapsibleSection>
    </div>
  );
};
