import React from 'react';
import { UIProvider } from './contexts/UIContext';
import { PlaybookViewProvider } from './contexts/PlaybookViewContext';
import { PlaybookDataProvider, usePlaybookData } from './contexts/PlaybookDataContext';
import { InstallListPanel } from './components/InstallListPanel';
import { InspectorPanel } from './components/InspectorPanel';
import { Toolbelt } from './components/Toolbelt';
import { FieldCanvas } from './components/FieldCanvas';
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts';

const AppContent: React.FC = () => {
  const { dispatch } = usePlaybookData();

  useGlobalShortcuts({
    onUndo: () => dispatch({ type: 'UNDO' }),
    onRedo: () => dispatch({ type: 'REDO' })
  });

  return (
    <div className="flex w-screen h-screen bg-[var(--cc-surface-1)] text-[var(--cc-text-primary)] overflow-hidden">
      {/* Left Rail: Install Library */}
      <InstallListPanel />

      {/* Center Stage: Field & Interaction Toolbelt */}
      <div className="flex-1 relative flex flex-col h-full overflow-hidden bg-[#1e3a10]">
        <FieldCanvas />
        <Toolbelt />
      </div>

      {/* Right Rail: Inspector */}
      <InspectorPanel />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <UIProvider>
      <PlaybookDataProvider>
        <PlaybookViewProvider>
          <AppContent />
        </PlaybookViewProvider>
      </PlaybookDataProvider>
    </UIProvider>
  );
};

export default App;