import React, { createContext, useContext, useReducer } from "react";
import { Play, PlaybookState, Route, PlayerId, Position, PlaybookSnapshot } from "../types";
import {
  addRouteToPlay,
  movePlayerInPlay,
  updateRouteInPlay,
  removeRoutesForPlayer,
} from "../services/routeManager";
import { createPlayFromFormation, alignPlayersForFormation, getFormationById } from "../services/formationService";
import { loadInitialPlaybook, usePersistPlaybook } from "../hooks/usePlaybookPersistence";

type PlaybookAction =
  | { type: "SET_ACTIVE_PLAY"; payload: { playId: string } }
  | { type: "ADD_ROUTE"; payload: { playId: string; route: Route } }
  | { type: "UPDATE_ROUTE"; payload: { playId: string; route: Route } }
  | { type: "CLEAR_PLAYER_ROUTES"; payload: { playId: string; playerId: PlayerId } }
  | { type: "MOVE_PLAYER"; payload: { playId: string; playerId: PlayerId; position: Position }; }
  | { type: "APPLY_FORMATION"; payload: { playId: string; formationId: string } }
  | { type: "SET_HASH"; payload: { playId: string; hash: 'left' | 'middle' | 'right' } }
  | { type: "RESET_TO_DEFAULT" }
  | { type: "UNDO" }
  | { type: "REDO" };

const FIELD_WIDTH = 1000;
const FIELD_HEIGHT = 600;
const DEFAULT_FORMATION_ID = "gun_doubles_right";
const MAX_HISTORY = 50;

function createDefaultState(): PlaybookState {
  const initialPlay = createPlayFromFormation(
    DEFAULT_FORMATION_ID,
    FIELD_WIDTH,
    FIELD_HEIGHT,
    "Base 2x2"
  );
  return {
    activePlayId: initialPlay.id,
    plays: [initialPlay],
    history: [],
    future: [],
  };
}

// Helper: Snapshots current state to history and clears future
const pushHistory = (state: PlaybookState): PlaybookState => {
  const snapshot: PlaybookSnapshot = {
    plays: state.plays,
    activePlayId: state.activePlayId,
  };
  
  // Append to history, slicing to ensure we don't exceed max size
  const newHistory = [...state.history, snapshot].slice(-MAX_HISTORY);
  
  return {
    ...state,
    history: newHistory,
    future: [], // Clear future path on new divergence
  };
};

function reducer(state: PlaybookState, action: PlaybookAction): PlaybookState {
  switch (action.type) {
    case "SET_ACTIVE_PLAY":
      return { ...state, activePlayId: action.payload.playId };
    
    case "ADD_ROUTE": {
      const stateWithHistory = pushHistory(state);
      const { playId, route } = action.payload;
      return {
        ...stateWithHistory,
        plays: stateWithHistory.plays.map((play) =>
          play.id === playId ? addRouteToPlay(play, route) : play
        ),
      };
    }

    case "UPDATE_ROUTE": {
      const stateWithHistory = pushHistory(state);
      const { playId, route } = action.payload;
      return {
        ...stateWithHistory,
        plays: stateWithHistory.plays.map((play) =>
          play.id === playId ? updateRouteInPlay(play, route) : play
        ),
      };
    }

    case "CLEAR_PLAYER_ROUTES": {
      const stateWithHistory = pushHistory(state);
      const { playId, playerId } = action.payload;
      return {
        ...stateWithHistory,
        plays: stateWithHistory.plays.map((play) =>
          play.id === playId ? removeRoutesForPlayer(play, playerId) : play
        ),
      };
    }

    case "MOVE_PLAYER": {
      const stateWithHistory = pushHistory(state);
      const { playId, playerId, position } = action.payload;
      return {
        ...stateWithHistory,
        plays: stateWithHistory.plays.map((play) =>
          play.id === playId
            ? movePlayerInPlay(play, playerId, position)
            : play
        ),
      };
    }

    case "APPLY_FORMATION": {
      const stateWithHistory = pushHistory(state);
      const { playId, formationId } = action.payload;
      const formation = getFormationById(formationId);
      if (!formation) return state;

      return {
        ...stateWithHistory,
        plays: stateWithHistory.plays.map((play) => {
          if (play.id !== playId) return play;

          // Preserve existing hash position if applying new formation
          const hash = play.hashPosition || 'middle';
          
          const newPlayers = alignPlayersForFormation(
            formation,
            FIELD_WIDTH,
            FIELD_HEIGHT,
            play.lineOfScrimmageY,
            hash
          );

          return {
            ...play,
            formationId: formation.id,
            players: newPlayers,
            routes: [] // Clear routes on formation change
          };
        }),
      };
    }

    case "SET_HASH": {
      const stateWithHistory = pushHistory(state);
      const { playId, hash } = action.payload;
      return {
        ...stateWithHistory,
        plays: stateWithHistory.plays.map((play) => {
           if (play.id !== playId) return play;
           const formation = getFormationById(play.formationId);
           if (!formation) return play;

           // Re-align players based on new hash
           const newPlayers = alignPlayersForFormation(
             formation,
             FIELD_WIDTH,
             FIELD_HEIGHT,
             play.lineOfScrimmageY,
             hash
           );
           
           return { ...play, hashPosition: hash, players: newPlayers, routes: [] };
        })
      };
    }

    case "RESET_TO_DEFAULT":
      return createDefaultState();

    case "UNDO": {
      if (state.history.length === 0) return state;
      
      const previous = state.history[state.history.length - 1];
      const newHistory = state.history.slice(0, -1);
      
      const currentSnapshot: PlaybookSnapshot = {
        plays: state.plays,
        activePlayId: state.activePlayId
      };

      return {
        ...state,
        plays: previous.plays,
        activePlayId: previous.activePlayId,
        history: newHistory,
        future: [currentSnapshot, ...state.future]
      };
    }

    case "REDO": {
      if (state.future.length === 0) return state;
      
      const next = state.future[0];
      const newFuture = state.future.slice(1);

      const currentSnapshot: PlaybookSnapshot = {
        plays: state.plays,
        activePlayId: state.activePlayId
      };

      return {
        ...state,
        plays: next.plays,
        activePlayId: next.activePlayId,
        history: [...state.history, currentSnapshot],
        future: newFuture
      };
    }

    default:
      return state;
  }
}

type PlaybookDataContextValue = {
  state: PlaybookState;
  activePlay: Play | null;
  dispatch: React.Dispatch<PlaybookAction>;
};

const PlaybookDataContext = createContext<PlaybookDataContextValue | undefined>(
  undefined
);

export const PlaybookDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const defaultState = createDefaultState();
  const [state, dispatch] = useReducer(
    reducer,
    defaultState,
    (initial) => loadInitialPlaybook(initial)
  );

  usePersistPlaybook(state);

  const activePlay =
    state.plays.find((p) => p.id === state.activePlayId) ?? null;

  return (
    <PlaybookDataContext.Provider value={{ state, activePlay, dispatch }}>
      {children}
    </PlaybookDataContext.Provider>
  );
};

export function usePlaybookData(): PlaybookDataContextValue {
  const ctx = useContext(PlaybookDataContext);
  if (!ctx) {
    throw new Error("usePlaybookData must be used within PlaybookDataProvider");
  }
  return ctx;
}
