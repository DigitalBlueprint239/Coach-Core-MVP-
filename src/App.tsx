import React from 'react';
import { UIProvider } from './contexts/UIContext';
import { PlaybookViewProvider } from './contexts/PlaybookViewContext';
import { PlaybookDataProvider, usePlaybookData } from './contexts/PlaybookDataContext';
import { PreviewProvider } from './contexts/PreviewContext';
import { SmartPlaybookLayout } from './features/smartPlaybook/SmartPlaybookLayout';
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts';
import { featureFlags } from './config/featureFlags';

// DEPRECATED: V1 App Content (Kept only for emergency fallback if needed)
import { InstallListPanel } from './components/InstallListPanel';
import { InspectorPanel } from './components/InspectorPanel';
import { Toolbelt } from './components/Toolbelt';
import { FieldCanvas } from './components/FieldCanvas';

const LegacyAppContent: React.FC = () => {
  const { dispatch } = usePlaybookData();
  useGlobalShortcuts({
    onUndo: () => dispatch({ type: 'UNDO' }),
    onRedo: () => dispatch({ type: 'REDO' })
  });
  return (
    <div className="flex w-screen h-screen bg-[var(--cc-surface-1)] text-[var(--cc-text-primary)] overflow-hidden">
      <InstallListPanel />
      <div className="flex-1 relative flex flex-col h-full overflow-hidden bg-[#1e3a10]">
        <FieldCanvas />
        <Toolbelt />
      </div>
      <InspectorPanel />
    </div>
  );
};

const AppContent: React.FC = () => {
  const { dispatch } = usePlaybookData();
  
  // Wire global shortcuts
  useGlobalShortcuts({
    onUndo: () => dispatch({ type: 'UNDO' }),
    onRedo: () => dispatch({ type: 'REDO' })
  });

  // Strict switch: Only show Smart Playbook if flag is enabled
  if (featureFlags.nextGenPlaybookEnabled) {
    return <SmartPlaybookLayout />;
  }
  return <LegacyAppContent />;
};

const App: React.FC = () => {
  console.log("App: Application Starting...");
  return (
    <UIProvider>
      <PlaybookDataProvider>
        <PlaybookViewProvider>
          <PreviewProvider>
            <AppContent />
          </PreviewProvider>
        </PlaybookViewProvider>
      </PlaybookDataProvider>
    </UIProvider>
  );
};

export default App;