import React, { createContext, useContext, useReducer } from "react";
import { Play, PlaybookState, Route, PlayerId, Position } from "../types";
import {
  addRouteToPlay,
  movePlayerInPlay,
  updateRouteInPlay,
} from "../services/routeManager";
import { createPlayFromFormation } from "../services/formationService";
import { loadInitialPlaybook, usePersistPlaybook } from "../hooks/usePlaybookPersistence";

type PlaybookAction =
  | { type: "SET_ACTIVE_PLAY"; payload: { playId: string } }
  | { type: "ADD_ROUTE"; payload: { playId: string; route: Route } }
  | { type: "UPDATE_ROUTE"; payload: { playId: string; route: Route } }
  | {
      type: "MOVE_PLAYER";
      payload: { playId: string; playerId: PlayerId; position: Position };
    }
  | { type: "RESET_TO_DEFAULT" }
  | { type: "UNDO" }
  | { type: "REDO" };

const FIELD_WIDTH = 1000;
const FIELD_HEIGHT = 600;
const DEFAULT_FORMATION_ID = "2x2-spread";

function createDefaultState(): PlaybookState {
  const initialPlay = createPlayFromFormation(
    DEFAULT_FORMATION_ID,
    FIELD_WIDTH,
    FIELD_HEIGHT,
    "2x2 Base"
  );
  return {
    activePlayId: initialPlay.id,
    plays: [initialPlay],
    history: [],
    future: [],
  };
}

function reducer(state: PlaybookState, action: PlaybookAction): PlaybookState {
  switch (action.type) {
    case "SET_ACTIVE_PLAY":
      return { ...state, activePlayId: action.payload.playId };
    case "ADD_ROUTE": {
      const { playId, route } = action.payload;
      return {
        ...state,
        plays: state.plays.map((play) =>
          play.id === playId ? addRouteToPlay(play, route) : play
        ),
      };
    }
    case "UPDATE_ROUTE": {
      const { playId, route } = action.payload;
      return {
        ...state,
        plays: state.plays.map((play) =>
          play.id === playId ? updateRouteInPlay(play, route) : play
        ),
      };
    }
    case "MOVE_PLAYER": {
      const { playId, playerId, position } = action.payload;
      return {
        ...state,
        plays: state.plays.map((play) =>
          play.id === playId
            ? movePlayerInPlay(play, playerId, position)
            : play
        ),
      };
    }
    case "RESET_TO_DEFAULT":
      return createDefaultState();
    case "UNDO":
      return state; // Placeholder
    case "REDO":
      return state; // Placeholder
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