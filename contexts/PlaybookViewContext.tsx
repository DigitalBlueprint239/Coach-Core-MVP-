import React, { createContext, useContext, useState, ReactNode } from 'react';

export type InteractionMode = 'select' | 'drawRoute';

interface PlaybookViewState {
  showDefensePlayers: boolean;
  interactionMode: InteractionMode;
  selectedPlayerId: string | null;
  selectedRouteId: string | null;
  
  toggleDefense: () => void;
  setInteractionMode: (mode: InteractionMode) => void;
  setSelectedPlayerId: (id: string | null) => void;
  setSelectedRouteId: (id: string | null) => void;
  selectRoute: (id: string | null) => void; // Alias for backward compatibility
}

const PlaybookViewContext = createContext<PlaybookViewState | undefined>(undefined);

export const PlaybookViewProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [showDefensePlayers, setShowDefensePlayers] = useState(true);
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('select');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);

  const toggleDefense = () => setShowDefensePlayers(prev => !prev);

  // When switching modes, it's often good UX to clear selection
  const handleSetInteractionMode = (mode: InteractionMode) => {
    setInteractionMode(mode);
    if (mode === 'drawRoute') {
      setSelectedRouteId(null);
    }
  };

  const selectRoute = (id: string | null) => setSelectedRouteId(id);

  return (
    <PlaybookViewContext.Provider 
      value={{ 
        showDefensePlayers, 
        interactionMode,
        selectedPlayerId,
        selectedRouteId,
        toggleDefense,
        setInteractionMode: handleSetInteractionMode,
        setSelectedPlayerId,
        setSelectedRouteId,
        selectRoute
      }}
    >
      {children}
    </PlaybookViewContext.Provider>
  );
};

export const usePlaybookView = () => {
  const context = useContext(PlaybookViewContext);
  if (!context) {
    throw new Error('usePlaybookView must be used within a PlaybookViewProvider');
  }
  return context;
};