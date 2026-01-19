import React, { createContext, useContext, useReducer, useMemo } from "react";
import { Play, PlaybookState, PlayerId, FieldPosition, Route, Player, PlaybookSnapshot } from "../types";
import { createPlayFromFormation } from "../services/formationService";
import { loadInitialPlaybook, usePersistPlaybook } from "../hooks/usePlaybookPersistence";

export type PlaybookAction =
  | { type: "SET_ACTIVE_PLAY"; payload: { playId: string } }
  | { type: "ADD_PLAY"; payload: { name: string; formationId: string } }
  | { type: "MOVE_PLAYER"; payload: { playId: string; playerId: PlayerId; position: FieldPosition }; }
  | { type: "UPDATE_PLAYER"; payload: { playId: string; playerId: string; updates: Partial<Player> }; }
  | { type: "APPLY_FORMATION"; payload: { playId: string; formationId: string } }
  | { type: "SET_HASH"; payload: { playId: string; hash: 'left' | 'middle' | 'right' } }
  | { type: "SET_LOS"; payload: { playId: string; yardLine: number } }
  | { type: "UPDATE_ROUTE"; payload: { playId: string; route: Route } }
  | { type: "ADD_ROUTE"; payload: { playId: string; route: Route } }
  | { type: "CLEAR_PLAYER_ROUTES"; payload: { playId: string; playerId: string } }
  | { type: "SET_SEMANTICS"; payload: { playId: string; families: string[]; concepts: string[]; tags: string[] } }
  | { type: "UNDO" }
  | { type: "REDO" };

interface PlaybookContextType {
  state: PlaybookState;
  activePlay: Play | null;
  dispatch: React.Dispatch<PlaybookAction>;
}

const MAX_HISTORY = 50;

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

const playbookReducer = (state: PlaybookState, action: PlaybookAction): PlaybookState => {
  const createSnapshot = (s: PlaybookState): PlaybookSnapshot => ({
    plays: deepClone(s.plays),
    activePlayId: s.activePlayId
  });

  switch (action.type) {
    case "SET_ACTIVE_PLAY":
      return { ...state, activePlayId: action.payload.playId };

    case "MOVE_PLAYER": {
      const { playId, playerId, position } = action.payload;
      // Defensive: ensure history is an array
      const currentHistory = Array.isArray(state.history) ? state.history : [];
      return {
        ...state,
        history: [...currentHistory.slice(-(MAX_HISTORY - 1)), createSnapshot(state)],
        future: [],
        plays: state.plays.map(p => p.id === playId ? {
          ...p,
          players: p.players.map(pl => pl.id === playerId ? { ...pl, position } : pl)
        } : p)
      };
    }

    case "ADD_ROUTE":
    case "UPDATE_ROUTE": {
      // Defensive: ensure history is an array
      const currentHistory = Array.isArray(state.history) ? state.history : [];
      return {
        ...state,
        history: [...currentHistory.slice(-(MAX_HISTORY - 1)), createSnapshot(state)],
        plays: state.plays.map(p => p.id === action.payload.playId ? {
          ...p,
          routes: [...p.routes.filter(r => r.playerId !== action.payload.route.playerId), action.payload.route]
        } : p)
      };
    }

    case "SET_SEMANTICS":
      return {
        ...state,
        plays: state.plays.map(p => p.id === action.payload.playId ? {
          ...p,
          offensiveFamilies: action.payload.families,
          coreConcepts: action.payload.concepts,
          tags: action.payload.tags
        } : p)
      };

    case "UNDO":
      // Defensive: ensure history exists and is an array
      if (!Array.isArray(state.history) || state.history.length === 0) return state;
      const prev = state.history[state.history.length - 1];
      // Defensive: validate snapshot structure
      if (!prev || !Array.isArray(prev.plays)) return state;
      return {
        ...state,
        plays: prev.plays,
        activePlayId: prev.activePlayId,
        history: state.history.slice(0, -1),
        future: [createSnapshot(state), ...(Array.isArray(state.future) ? state.future : [])]
      };

    case "REDO":
      // Defensive: ensure future exists and is an array
      if (!Array.isArray(state.future) || state.future.length === 0) return state;
      const next = state.future[0];
      // Defensive: validate snapshot structure
      if (!next || !Array.isArray(next.plays)) return state;
      return {
        ...state,
        plays: next.plays,
        activePlayId: next.activePlayId,
        future: state.future.slice(1),
        history: [...(Array.isArray(state.history) ? state.history : []), createSnapshot(state)]
      };

    case "APPLY_FORMATION": {
      const { playId, formationId } = action.payload;
      const newPlay = createPlayFromFormation(formationId);
      // Defensive: ensure history is an array
      const currentHistory = Array.isArray(state.history) ? state.history : [];
      return {
        ...state,
        history: [...currentHistory, createSnapshot(state)],
        plays: state.plays.map(p => p.id === playId ? { ...newPlay, id: playId, name: p.name } : p)
      };
    }

    case "SET_LOS":
      return {
        ...state,
        plays: state.plays.map(p => p.id === action.payload.playId ? { ...p, yardLine: action.payload.yardLine } : p)
      };

    default:
      return state;
  }
};

const PlaybookDataContext = createContext<PlaybookContextType | null>(null);

export const PlaybookDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(playbookReducer, null, () => {
    const defaultPlay = createPlayFromFormation("gun_doubles_right", "Base Scheme");
    return loadInitialPlaybook({
      activePlayId: defaultPlay.id,
      plays: [defaultPlay],
      history: [],
      future: [],
      version: 9.0
    });
  });

  usePersistPlaybook(state);
  
  const activePlay = useMemo(() => 
    state.plays.find(p => p.id === state.activePlayId) || state.plays[0] || null
  , [state.plays, state.activePlayId]);

  return (
    <PlaybookDataContext.Provider value={{ state, activePlay, dispatch }}>
      {children}
    </PlaybookDataContext.Provider>
  );
};

export const usePlaybookData = () => {
  const context = useContext(PlaybookDataContext);
  if (!context) throw new Error("usePlaybookData must be used within PlaybookDataProvider");
  return context;
};