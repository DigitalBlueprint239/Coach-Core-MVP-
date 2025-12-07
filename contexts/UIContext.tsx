import React, { createContext, useContext, useState, ReactNode } from 'react';

type ActivePanel = 'playbook' | 'analytics' | 'install' | null;

interface UIState {
  isSidebarOpen: boolean;
  activePanel: ActivePanel;
  toggleSidebar: () => void;
  setActivePanel: (panel: ActivePanel) => void;
}

const UIContext = createContext<UIState | undefined>(undefined);

export const UIProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activePanel, setActivePanel] = useState<ActivePanel>('playbook');

  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

  return (
    <UIContext.Provider value={{ isSidebarOpen, activePanel, toggleSidebar, setActivePanel }}>
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
};