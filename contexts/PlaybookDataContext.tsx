import React, { createContext, useContext, useReducer, useMemo } from "react";
import { produce } from "immer";
import { 
  Play, 
  PlaybookState, 
  Route, 
  Player, 
  FieldPosition, 
  Collaborator, 
  Op, 
  PlayHistory 
} from "../types";
import { createPlayFromFormation } from "../services/formationService";
import { loadInitialPlaybook, usePersistPlaybook } from "../hooks/usePlaybookPersistence";
import { applyOpToPlay, getInverseOp, compactHistory } from "../store/historyManager";
import { CANVAS } from "../utils/CoordinateConverter";

export type PlaybookAction =
  | { type: "SET_ACTIVE_PLAY"; payload: { playId: string } }
  | { type: "ADD_PLAY"; payload?: { name: string; formationId: string } }
  | { type: "TACTICAL_ADJUST"; payload: { playId: string; playerId: string; position: FieldPosition; route?: Route }; meta?: { isFinal: boolean } }
  | { type: "UPDATE_PLAYER"; payload: { playId: string; playerId: string; updates: Partial<Player> }; }
  | { type: "APPLY_FORMATION"; payload: { playId: string; formationId: string } }
  | { type: "SET_HASH"; payload: { playId: string; hash: 'left' | 'middle' | 'right' } }
  | { type: "SET_LOS"; payload: { playId: string; yardLine: number } }
  | { type: "SET_SEMANTICS"; payload: { playId: string; families: string[]; concepts: string[]; tags: string[] } }
  | { type: "SYNC_COLLABORATOR"; payload: { collaborator: Collaborator } }
  | { type: "CLEAR_PLAYER_ROUTES"; payload: { playId: string; playerId: string } }
  | { type: "UNDO" }
  | { type: "REDO" };

const playbookReducer = produce((draft: PlaybookState, action: PlaybookAction) => {
  const ensureHistoryEntry = (playId: string) => {
    if (!draft.history[playId]) {
      const play = draft.plays.find(p => p.id === playId);
      if (play) {
        draft.history[playId] = {
          baseSnapshot: JSON.parse(JSON.stringify(play)),
          undoStack: [],
          redoStack: []
        };
      }
    }
    return draft.history[playId];
  };

  const pushOp = (playId: string, op: Op) => {
    const hist = ensureHistoryEntry(playId);
    if (hist) {
      hist.undoStack.push(op);
      hist.redoStack = [];
      draft.history[playId] = compactHistory(hist);
    }
  };

  switch (action.type) {
    case "SET_ACTIVE_PLAY":
      draft.activePlayId = action.payload.playId;
      ensureHistoryEntry(action.payload.playId);
      break;

    case "ADD_PLAY": {
      const name = action.payload?.name || `New Play ${draft.plays.length + 1}`;
      const fId = action.payload?.formationId || "gun_doubles_right";
      const newPlay = createPlayFromFormation(fId, CANVAS.WIDTH, CANVAS.HEIGHT, name);
      draft.plays.push(newPlay);
      draft.activePlayId = newPlay.id;
      ensureHistoryEntry(newPlay.id);
      break;
    }

    case "TACTICAL_ADJUST": {
      const { playId, playerId, position, route } = action.payload;
      const play = draft.plays.find(p => p.id === playId);
      if (!play) break;
      const player = play.players.find(p => p.id === playerId);
      if (!player) break;

      if (action.meta?.isFinal) {
        pushOp(playId, {
          type: 'OP_MOVE_PLAYER',
          playId,
          clientId: draft.myClientId,
          timestamp: Date.now(),
          playerId,
          before: JSON.parse(JSON.stringify(player.position)),
          after: JSON.parse(JSON.stringify(position))
        });
      }

      player.position = position;
      if (route) {
        play.routes = [...play.routes.filter(r => r.playerId !== playerId), route];
      }
      play.version += 1;
      play.semanticDirty = true;
      break;
    }

    case "UNDO": {
      const playId = draft.activePlayId;
      if (!playId) break;
      const hist = draft.history[playId];
      if (!hist || !hist.undoStack || hist.undoStack.length === 0) break;
      const op = hist.undoStack.pop()!;
      const play = draft.plays.find(p => p.id === playId);
      if (play) {
        applyOpToPlay(play, getInverseOp(op));
        hist.redoStack.push(op);
      }
      break;
    }

    case "REDO": {
      const playId = draft.activePlayId;
      if (!playId) break;
      const hist = draft.history[playId];
      if (!hist || !hist.redoStack || hist.redoStack.length === 0) break;
      const op = hist.redoStack.pop()!;
      const play = draft.plays.find(p => p.id === playId);
      if (play) {
        applyOpToPlay(play, op);
        hist.undoStack.push(op);
      }
      break;
    }

    case "SET_LOS": {
      const play = draft.plays.find(p => p.id === action.payload.playId);
      if (play) play.yardLine = action.payload.yardLine;
      break;
    }

    case "SET_HASH": {
      const play = draft.plays.find(p => p.id === action.payload.playId);
      if (play) play.hashPosition = action.payload.hash;
      break;
    }
  }
});

const PlaybookDataContext = createContext<{
  state: PlaybookState;
  activePlay: Play | null;
  dispatch: React.Dispatch<PlaybookAction>;
} | null>(null);

export const PlaybookDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(playbookReducer, null, () => {
    const defaultPlay = createPlayFromFormation("gun_doubles_right", CANVAS.WIDTH, CANVAS.HEIGHT, "Base Scheme");
    const initialShell: PlaybookState = {
      activePlayId: defaultPlay.id,
      plays: [defaultPlay],
      history: {
        [defaultPlay.id]: { 
          baseSnapshot: JSON.parse(JSON.stringify(defaultPlay)), 
          undoStack: [], 
          redoStack: [] 
        }
      },
      collaborators: {},
      myClientId: Math.random().toString(36).substring(7),
      version: 9.0
    };
    
    const loaded = loadInitialPlaybook(initialShell);
    
    // Proactive Sanitization: Ensure history mapping exists for all loaded plays
    if (!loaded.history || Array.isArray(loaded.history)) {
      loaded.history = {};
    }
    
    loaded.plays.forEach(play => {
      if (!loaded.history[play.id]) {
        loaded.history[play.id] = {
          baseSnapshot: JSON.parse(JSON.stringify(play)),
          undoStack: [],
          redoStack: []
        };
      }
    });

    return loaded;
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