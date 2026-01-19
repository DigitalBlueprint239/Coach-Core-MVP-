import React, { useState } from 'react';
import { InspectorProvider } from './context/InspectorContext';
import { TabBar } from './components/TabBar';
import { DesignTab } from './tabs/DesignTab';
import { AnimationTab } from './tabs/AnimationTab';
import { AdvancedTab } from './tabs/AdvancedTab';
import { INSPECTOR_TABS } from './constants';
import type { InspectorPanelProps, InspectorTab } from './types';
import './InspectorPanel.css';

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  selectedPlayer, selectedRoute, currentFormation, hashVariant, lineOfScrimmage, onPlayerUpdate, onRouteUpdate, onFormationChange, onHashVariantChange, onLineOfScrimmageChange, defaultTab = 'design', width = 280,
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>(defaultTab);

  return (
    <InspectorProvider>
      <aside className="inspector-panel" style={{ width }} role="complementary" aria-label="Inspector">
        <TabBar tabs={INSPECTOR_TABS} activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="inspector-panel__content">
          {activeTab === 'design' && (
            <DesignTab selectedPlayer={selectedPlayer} selectedRoute={selectedRoute} hashVariant={hashVariant} lineOfScrimmage={lineOfScrimmage} onPlayerUpdate={onPlayerUpdate} onHashVariantChange={onHashVariantChange} onLineOfScrimmageChange={onLineOfScrimmageChange} />
          )}
          {activeTab === 'animation' && <AnimationTab />}
          {activeTab === 'advanced' && <AdvancedTab />}
        </div>
      </aside>
    </InspectorProvider>
  );
};

export default InspectorPanel;