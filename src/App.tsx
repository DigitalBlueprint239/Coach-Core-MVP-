import React from 'react';
import { PlaybookDataProvider, usePlaybookData } from './contexts/PlaybookDataContext';
import { PlaybookViewProvider } from './contexts/PlaybookViewContext';
import { SmartPlaybookLayout } from './features/smartPlaybook/SmartPlaybookLayout';
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts';
import { ErrorBoundary } from './components/ErrorBoundary';

const AppContent: React.FC = () => {
  const { dispatch } = usePlaybookData();
  
  // Wire global shortcuts for history management
  useGlobalShortcuts({
    onUndo: () => dispatch({ type: 'UNDO' }),
    onRedo: () => dispatch({ type: 'REDO' })
  });

  return <SmartPlaybookLayout />;
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <PlaybookDataProvider>
        <PlaybookViewProvider>
          <AppContent />
        </PlaybookViewProvider>
      </PlaybookDataProvider>
    </ErrorBoundary>
  );
};

export default App;