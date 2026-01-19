import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Route } from '../types';

export type InteractionMode = 'select' | 'route' | 'block' | 'motion' | 'text' | 'eraser';
export type HashVariant = 'HS' | 'NCAA' | 'NFL';
export type ActivePanel = 'playbook' | 'analytics' | 'install' | null;

interface PlaybookViewState {
  showDefensePlayers: boolean;
  interactionMode: InteractionMode;
  fieldHashVariant: HashVariant;
  selectedPlayerIds: string[];
  selectedPlayerId: string | null;
  selectedRouteId: string | null;
  activePanel: ActivePanel;
  isSidebarOpen: boolean;
  usePositionColors: boolean;
  defaultPlayerColor: string;
  previewRoute: Route | null;
  
  // PHASE 4: VISUAL LANGUAGE
  isChalkMode: boolean;
  fieldLighting: number; // 0 (dark/vignette) to 1 (bright/stadium)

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
  setActivePanel: (panel: ActivePanel) => void;
  toggleSidebar: () => void;
  
  // NEW ACTIONS
  toggleChalkMode: () => void;
  setFieldLighting: (val: number) => void;
}

const PlaybookViewContext = createContext<PlaybookViewState | undefined>(undefined);

export const PlaybookViewProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activePanel, setActivePanel] = useState<ActivePanel>('playbook');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showDefensePlayers, setShowDefensePlayers] = useState(true);
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('select');
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [fieldHashVariant, setFieldHashVariant] = useState<HashVariant>('HS');
  const [previewRoute, setPreviewRoute] = useState<Route | null>(null);
  const [usePositionColors, setUsePositionColors] = useState(false);
  const [defaultPlayerColor, setDefaultPlayerColor] = useState('#22D3EE');
  
  // PHASE 4 INITIALS
  const [isChalkMode, setIsChalkMode] = useState(false);
  const [fieldLighting, setFieldLighting] = useState(0.7);

  const toggleDefense = () => setShowDefensePlayers(prev => !prev);
  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);
  const toggleChalkMode = () => setIsChalkMode(prev => !prev);

  const handleSetInteractionMode = (mode: InteractionMode) => {
    setInteractionMode(mode);
    if (mode !== 'select') setSelectedRouteId(null);
  };

  const togglePlayerSelection = useCallback((id: string, multi = false) => {
    setSelectedPlayerIds(prev => {
      if (multi) return prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id];
      return [id];
    });
  }, []);

  const value: PlaybookViewState = { 
    showDefensePlayers, interactionMode, fieldHashVariant, selectedPlayerIds,
    selectedPlayerId: selectedPlayerIds[0] || null,
    selectedRouteId, activePanel, isSidebarOpen, usePositionColors, defaultPlayerColor,
    previewRoute, isChalkMode, fieldLighting,
    toggleDefense, setInteractionMode: handleSetInteractionMode, setSelectedPlayerIds,
    setSelectedPlayerId: (id) => setSelectedPlayerIds(id ? [id] : []),
    togglePlayerSelection, setSelectedRouteId, setPreviewRoute, setFieldHashVariant,
    setUsePositionColors, setDefaultPlayerColor, setActivePanel, toggleSidebar,
    toggleChalkMode, setFieldLighting
  };

  return (
    <PlaybookViewContext.Provider value={value}>
      {children}
    </PlaybookViewContext.Provider>
  );
};

export const usePlaybookView = () => {
  const context = useContext(PlaybookViewContext);
  if (!context) throw new Error('usePlaybookView error');
  return context;
};