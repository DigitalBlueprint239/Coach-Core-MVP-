import React from 'react';
import type { TabBarProps } from '../types';
import './TabBar.css';

export const TabBar: React.FC<TabBarProps> = ({ tabs, activeTab, onTabChange }) => {
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let newIndex = index;
    if (e.key === 'ArrowLeft') {
      newIndex = index > 0 ? index - 1 : tabs.length - 1;
      e.preventDefault();
    } else if (e.key === 'ArrowRight') {
      newIndex = index < tabs.length - 1 ? index + 1 : 0;
      e.preventDefault();
    }
    if (newIndex !== index) onTabChange(tabs[newIndex].id);
  };

  return (
    <div className="tab-bar" role="tablist" aria-label="Inspector tabs">
      {tabs.map((tab, index) => (
        <button
          key={tab.id}
          role="tab"
          id={`tab-${tab.id}`}
          aria-selected={activeTab === tab.id}
          aria-controls={`panel-${tab.id}`}
          tabIndex={activeTab === tab.id ? 0 : -1}
          className={`tab-bar__tab ${activeTab === tab.id ? 'tab-bar__tab--active' : ''}`}
          onClick={() => onTabChange(tab.id)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          title={tab.description}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};