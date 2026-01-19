import React from 'react';
import type { PropertyRowProps } from '../types';
import './PropertyRow.css';

export const PropertyRow: React.FC<PropertyRowProps> = ({ label, tooltip, children, fullWidth = false }) => {
  return (
    <div className={`property-row ${fullWidth ? 'property-row--full-width' : ''}`}>
      <label className="property-row__label" title={tooltip}>{label}</label>
      <div className="property-row__input">{children}</div>
    </div>
  );
};