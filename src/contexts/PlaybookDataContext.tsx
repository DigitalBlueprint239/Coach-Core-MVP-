import React, { createContext, useContext, useReducer, useEffect } from "react";
import { Play, PlaybookState, Route, PlayerId, Position, PlaybookSnapshot } from "../types";
import {
  addRouteToPlay,
  movePlayerInPlay,
  updateRouteInPlay,
  removeRoutesForPlayer,
} from "../services/routeManager";
import { 
  alignPlayersForFormation, 
  getFormationById, 
  createPlayFromFormation,
  generateStandardDefense 
} from "../services/formationService";
import { loadInitialPlaybook, usePersistPlaybook } from "../hooks/usePlaybookPersistence";

type PlaybookAction =
  | { type: "SET_ACTIVE_PLAY"; payload: { playId: string } }
  | { type: "ADD_PLAY" }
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
  // console.log("PlaybookReducer Action:", action.type); // Uncomment for verbose logging
  switch (action.type) {
    case "SET_ACTIVE_PLAY":
      return { ...state, activePlayId: action.payload.playId };

    case "ADD_PLAY": {
      const stateWithHistory = pushHistory(state);
      const newPlay = createPlayFromFormation(
        DEFAULT_FORMATION_ID,
        FIELD_WIDTH,
        FIELD_HEIGHT,
        `New Play ${stateWithHistory.plays.length + 1}`
      );
      return {
        ...stateWithHistory,
        plays: [...stateWithHistory.plays, newPlay],
        activePlayId: newPlay.id,
      };
    }
    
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

          const hash = play.hashPosition || 'middle';
          
          // 1. Generate New Offense
          const newOffense = alignPlayersForFormation(
            formation,
            FIELD_WIDTH,
            FIELD_HEIGHT,
            play.lineOfScrimmageY,
            hash
          );

          // 2. Preserve Existing Defense (or generate if missing)
          const existingDefense = play.players.filter(p => p.side === 'defense');
          const defense = existingDefense.length > 0 
            ? existingDefense 
            : generateStandardDefense(FIELD_WIDTH, FIELD_HEIGHT, play.lineOfScrimmageY);

          return {
            ...play,
            formationId: formation.id,
            players: [...newOffense, ...defense],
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

           const newOffense = alignPlayersForFormation(
             formation,
             FIELD_WIDTH,
             FIELD_HEIGHT,
             play.lineOfScrimmageY,
             hash
           );

           // Preserve Defense logic for Hash change as well
           const existingDefense = play.players.filter(p => p.side === 'defense');
           // In a real app, we might want to shift defense based on hash too, 
           // but for now, preserving exact positions is safer than regeneration.
           // Or regenerate to re-center them? Let's preserve for custom edits.
           
           return { 
               ...play, 
               hashPosition: hash, 
               players: [...newOffense, ...existingDefense], 
               routes: [] 
           };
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
  console.log("PlaybookDataProvider: Mounting...");
  
  const defaultState = createDefaultState();
  const [state, dispatch] = useReducer(
    reducer,
    defaultState,
    (initial) => {
      console.log("PlaybookDataProvider: Loading initial state from storage...");
      return loadInitialPlaybook(initial);
    }
  );

  usePersistPlaybook(state);

  const activePlay =
    state.plays.find((p) => p.id === state.activePlayId) ?? null;

  useEffect(() => {
    console.log("PlaybookDataProvider: State Initialized", { 
      playCount: state.plays.length, 
      activePlayId: state.activePlayId 
    });
  }, []);

  return (
    <PlaybookDataContext.Provider value={{ state, activePlay, dispatch }}>
      {children}
    </PlaybookDataContext.Provider>
  );
};

export function usePlaybookData(): PlaybookDataContextValue {
  const ctx = useContext(PlaybookDataContext);
  if (!ctx) {
    console.error("usePlaybookData must be used within PlaybookDataProvider");
    throw new Error("usePlaybookData must be used within PlaybookDataProvider");
  }
  return ctx;
}