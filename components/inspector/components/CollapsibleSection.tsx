import React from 'react';
import { useInspector } from '../context/InspectorContext';
import type { CollapsibleSectionProps } from '../types';
import './CollapsibleSection.css';

const ChevronIcon: React.FC<{ rotated: boolean }> = ({ rotated }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`chevron-icon ${rotated ? 'chevron-icon--rotated' : ''}`} aria-hidden="true">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({ id, title, children, badge, alwaysOpen = false }) => {
  const { isSectionCollapsed, toggleSection } = useInspector();
  const isOpen = alwaysOpen ? true : !isSectionCollapsed(id);

  const handleToggle = () => { if (!alwaysOpen) toggleSection(id); };

  return (
    <div className={`collapsible-section ${isOpen ? 'collapsible-section--open' : ''}`}>
      <button type="button" className="collapsible-section__header" onClick={handleToggle} aria-expanded={isOpen} aria-controls={`section-content-${id}`} disabled={alwaysOpen}>
        {!alwaysOpen && <ChevronIcon rotated={isOpen} />}
        <span className="collapsible-section__title">{title}</span>
        {badge !== undefined && <span className="collapsible-section__badge">{badge}</span>}
      </button>
      <div id={`section-content-${id}`} className="collapsible-section__content" role="region" hidden={!isOpen}>
        <div className="collapsible-section__inner">{children}</div>
      </div>
    </div>
  );
};