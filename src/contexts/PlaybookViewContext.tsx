import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export type InteractionMode = 'select' | 'drawRoute';
export type HashVariant = 'HS' | 'NCAA' | 'NFL';

interface PlaybookViewState {
  showDefensePlayers: boolean;
  interactionMode: InteractionMode;
  selectedPlayerId: string | null;
  selectedRouteId: string | null;
  fieldHashVariant: HashVariant;
  
  // Color Settings
  usePositionColors: boolean;
  defaultPlayerColor: string;
  
  toggleDefense: () => void;
  setInteractionMode: (mode: InteractionMode) => void;
  setSelectedPlayerId: (id: string | null) => void;
  setSelectedRouteId: (id: string | null) => void;
  selectRoute: (id: string | null) => void; // Alias for backward compatibility
  setFieldHashVariant: (variant: HashVariant) => void;
  
  // Color Setters
  setUsePositionColors: (enabled: boolean) => void;
  setDefaultPlayerColor: (color: string) => void;
}

const PlaybookViewContext = createContext<PlaybookViewState | undefined>(undefined);

export const PlaybookViewProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  console.log("PlaybookViewProvider: Mounting...");

  const [showDefensePlayers, setShowDefensePlayers] = useState(true);
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('select');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [fieldHashVariant, setFieldHashVariant] = useState<HashVariant>('HS');
  
  // Color Defaults
  const [usePositionColors, setUsePositionColors] = useState(false);
  const [defaultPlayerColor, setDefaultPlayerColor] = useState('#3b82f6'); // Tailwind blue-500

  const toggleDefense = () => setShowDefensePlayers(prev => !prev);

  // When switching modes, it's often good UX to clear selection
  const handleSetInteractionMode = (mode: InteractionMode) => {
    console.log("PlaybookViewProvider: Mode changed to", mode);
    setInteractionMode(mode);
    if (mode === 'drawRoute') {
      setSelectedRouteId(null);
    }
  };

  const selectRoute = (id: string | null) => setSelectedRouteId(id);

  const value = { 
    showDefensePlayers, 
    interactionMode,
    selectedPlayerId,
    selectedRouteId,
    fieldHashVariant,
    usePositionColors,
    defaultPlayerColor,
    toggleDefense,
    setInteractionMode: handleSetInteractionMode,
    setSelectedPlayerId,
    setSelectedRouteId,
    selectRoute,
    setFieldHashVariant,
    setUsePositionColors,
    setDefaultPlayerColor
  };

  useEffect(() => {
    console.log("PlaybookViewProvider: Provider Initialized");
  }, []);

  return (
    <PlaybookViewContext.Provider value={value}>
      {children}
    </PlaybookViewContext.Provider>
  );
};

export const usePlaybookView = () => {
  const context = useContext(PlaybookViewContext);
  if (!context) {
    console.error("usePlaybookView must be used within a PlaybookViewProvider");
    throw new Error('usePlaybookView must be used within a PlaybookViewProvider');
  }
  return context;
};