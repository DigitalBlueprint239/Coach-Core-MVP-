import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Route } from '../types';

export type InteractionMode = 'select' | 'route' | 'block' | 'motion' | 'text' | 'eraser';
export type HashVariant = 'HS' | 'NCAA' | 'NFL';

interface PlaybookViewState {
  showDefensePlayers: boolean;
  interactionMode: InteractionMode;
  selectedPlayerIds: string[];
  selectedPlayerId: string | null;
  selectedRouteId: string | null;
  fieldHashVariant: HashVariant;
  
  // New state for route selection UI
  previewRoute: Route | null;
  
  usePositionColors: boolean;
  defaultPlayerColor: string;
  
  toggleDefense: () => void;
  setInteractionMode: (mode: InteractionMode) => void;
  setSelectedPlayerIds: (ids: string[]) => void;
  setSelectedPlayerId: (id: string | null) => void;
  togglePlayerSelection: (id: string, multi?: boolean) => void;
  setSelectedRouteId: (id: string | null) => void;
  setPreviewRoute: (route: Route | null) => void;
  setFieldHashVariant: (variant: HashVariant) => void;
  
  setUsePositionColors: (enabled: boolean) => void;
  setDefaultPlayerColor: (color: string) => void;
}

const PlaybookViewContext = createContext<PlaybookViewState | undefined>(undefined);

export const PlaybookViewProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [showDefensePlayers, setShowDefensePlayers] = useState(true);
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('select');
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [fieldHashVariant, setFieldHashVariant] = useState<HashVariant>('HS');
  const [previewRoute, setPreviewRoute] = useState<Route | null>(null);
  
  const [usePositionColors, setUsePositionColors] = useState(false);
  const [defaultPlayerColor, setDefaultPlayerColor] = useState('#3b82f6');

  const toggleDefense = () => setShowDefensePlayers(prev => !prev);

  const handleSetInteractionMode = (mode: InteractionMode) => {
    setInteractionMode(mode);
    if (mode !== 'select') {
      setSelectedRouteId(null);
    }
  };

  const togglePlayerSelection = useCallback((id: string, multi = false) => {
    setSelectedPlayerIds(prev => {
      if (multi) {
        return prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id];
      }
      return [id];
    });
  }, []);

  const setSelectedPlayerId = useCallback((id: string | null) => {
    setSelectedPlayerIds(id ? [id] : []);
  }, []);

  const value = { 
    showDefensePlayers, 
    interactionMode,
    selectedPlayerIds,
    selectedPlayerId: selectedPlayerIds[0] || null,
    selectedRouteId,
    fieldHashVariant,
    previewRoute,
    usePositionColors,
    defaultPlayerColor,
    toggleDefense,
    setInteractionMode: handleSetInteractionMode,
    setSelectedPlayerIds,
    setSelectedPlayerId,
    togglePlayerSelection,
    setSelectedRouteId,
    setPreviewRoute,
    setFieldHashVariant,
    setUsePositionColors,
    setDefaultPlayerColor
  };

  return (
    <div className="deprecated-ui-placeholder-context">
    <PlaybookViewContext.Provider value={value}>
      {children}
    </PlaybookViewContext.Provider>
    </div>
  );
};

export const usePlaybookView = () => {
  const context = useContext(PlaybookViewContext);
  if (!context) {
    throw new Error('usePlaybookView must be used within a PlaybookViewProvider');
  }
  return context;
};