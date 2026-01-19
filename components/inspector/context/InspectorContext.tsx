import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import type { InspectorContextValue, CollapsedSections } from '../types';
import { DEFAULT_COLLAPSED_SECTIONS } from '../constants';

const InspectorContext = createContext<InspectorContextValue | null>(null);

export function useInspector(): InspectorContextValue {
  const context = useContext(InspectorContext);
  if (!context) {
    throw new Error('useInspector must be used within InspectorProvider');
  }
  return context;
}

export const InspectorProvider: React.FC<{ children: React.ReactNode; initialCollapsed?: CollapsedSections }> = ({
  children,
  initialCollapsed = DEFAULT_COLLAPSED_SECTIONS,
}) => {
  const [collapsedSections, setCollapsedSections] = useState<CollapsedSections>(initialCollapsed);

  const toggleSection = useCallback((sectionId: string) => {
    setCollapsedSections(prev => ({ ...prev, [sectionId]: !prev[sectionId] }));
  }, []);

  const isSectionCollapsed = useCallback((sectionId: string) => collapsedSections[sectionId] ?? false, [collapsedSections]);

  const expandAll = useCallback(() => {
    setCollapsedSections(prev => {
      const updated: CollapsedSections = {};
      Object.keys(prev).forEach(key => { updated[key] = false; });
      return updated;
    });
  }, []);

  const collapseAll = useCallback(() => {
    setCollapsedSections(prev => {
      const updated: CollapsedSections = {};
      Object.keys(prev).forEach(key => { updated[key] = true; });
      return updated;
    });
  }, []);

  const value = useMemo(() => ({
    collapsedSections, toggleSection, isSectionCollapsed, expandAll, collapseAll,
  }), [collapsedSections, toggleSection, isSectionCollapsed, expandAll, collapseAll]);

  return <InspectorContext.Provider value={value}>{children}</InspectorContext.Provider>;
};