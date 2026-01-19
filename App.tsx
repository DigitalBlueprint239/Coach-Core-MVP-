
import React, { useState } from 'react';
import { PlaybookDataProvider, usePlaybookData } from './contexts/PlaybookDataContext';
import { PlaybookViewProvider, usePlaybookView } from './contexts/PlaybookViewContext';
import { UIProvider } from './contexts/UIContext';
import { Header } from './components/layout/Header';
import { Toolbar } from './components/layout/Toolbar';
import { PlaybookSidebar } from './components/layout/PlaybookSidebar';
import { InspectorPanel } from './components/layout/InspectorPanel';
import { FieldCanvas } from './components/FieldCanvas';
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts';

const AppLayout: React.FC = () => {
  const { dispatch } = usePlaybookData();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Wire global shortcuts
  useGlobalShortcuts({
    onUndo: () => dispatch({ type: 'UNDO' }),
    onRedo: () => dispatch({ type: 'REDO' })
  });

  return (
    <div className="h-screen flex flex-col bg-[#0D0D0F] select-none">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex-1 flex overflow-hidden">
        <PlaybookSidebar 
          isOpen={sidebarOpen} 
          onToggle={() => setSidebarOpen(false)} 
        />

        <main className="flex-1 relative bg-[#0F1419] overflow-hidden">
          <FieldCanvas />
        </main>

        <InspectorPanel />
      </div>

      <Toolbar />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <UIProvider>
      <PlaybookDataProvider>
        <PlaybookViewProvider>
          <AppLayout />
        </PlaybookViewProvider>
      </PlaybookDataProvider>
    </UIProvider>
  );
};

export default App;
