import React from 'react';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { PropertyRow } from '../components/PropertyRow';
import { LOS_OPTIONS } from '../constants';
import './FieldSettingsSection.css';

interface FieldSettingsSectionProps {
  hashVariant: 'HS' | 'NCAA' | 'NFL';
  lineOfScrimmage: number;
  onHashVariantChange: (variant: 'HS' | 'NCAA' | 'NFL') => void;
  onLineOfScrimmageChange: (yardLine: number) => void;
}

export const FieldSettingsSection: React.FC<FieldSettingsSectionProps> = ({
  hashVariant, lineOfScrimmage, onHashVariantChange, onLineOfScrimmageChange,
}) => {
  const hashOptions: ('HS' | 'NCAA' | 'NFL')[] = ['HS', 'NCAA', 'NFL'];

  return (
    <CollapsibleSection id="fieldSettings" title="Field Settings">
      <PropertyRow label="Hash Marks" fullWidth>
        <div className="hash-buttons">
          {hashOptions.map((opt) => (
            <button key={opt} type="button" className={`hash-button ${hashVariant === opt ? 'hash-button--active' : ''}`} onClick={() => onHashVariantChange(opt)}>
              {opt}
            </button>
          ))}
        </div>
      </PropertyRow>
      <PropertyRow label="Ball Spot (Yard Line)">
        <select value={lineOfScrimmage} onChange={(e) => onLineOfScrimmageChange(parseInt(e.target.value, 10))}>
          {LOS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </PropertyRow>
    </CollapsibleSection>
  );
};
