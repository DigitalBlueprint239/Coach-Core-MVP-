import React from 'react';
import { Player as GlobalPlayer, Route as GlobalRoute } from '../../types';

export type InspectorTab = 'design' | 'animation' | 'advanced';

export interface TabDefinition {
  id: InspectorTab;
  label: string;
  icon?: React.ComponentType<{ size?: number }>;
  description?: string;
}

export type CollapsedSections = Record<string, boolean>;

export interface InspectorContextValue {
  collapsedSections: CollapsedSections;
  toggleSection: (sectionId: string) => void;
  isSectionCollapsed: (sectionId: string) => boolean;
  expandAll: () => void;
  collapseAll: () => void;
}

export interface InspectorPanelProps {
  selectedPlayer: GlobalPlayer | null;
  selectedRoute: GlobalRoute | null;
  currentFormation: string;
  hashVariant: 'HS' | 'NCAA' | 'NFL';
  lineOfScrimmage: number;
  onPlayerUpdate: (playerId: string, updates: Partial<GlobalPlayer>) => void;
  onRouteUpdate: (routeId: string, updates: Partial<GlobalRoute>) => void;
  onFormationChange: (formationId: string) => void;
  onHashVariantChange: (variant: 'HS' | 'NCAA' | 'NFL') => void;
  onLineOfScrimmageChange: (yardLine: number) => void;
  defaultTab?: InspectorTab;
  width?: number;
}

export interface TabBarProps {
  tabs: TabDefinition[];
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
}

export interface CollapsibleSectionProps {
  id: string;
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  badge?: string | number;
  alwaysOpen?: boolean;
}

export interface PropertyRowProps {
  label: string;
  tooltip?: string;
  children: React.ReactNode;
  fullWidth?: boolean;
}