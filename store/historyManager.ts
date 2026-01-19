
import { Op, Play, PlayHistory } from '../types';

/**
 * Computes the inverse of an operation for Undo functionality.
 */
export function getInverseOp(op: Op): Op {
  return {
    ...op,
    before: op.after,
    after: op.before,
    timestamp: Date.now()
  };
}

/**
 * Applies an operation to a Play draft.
 * Used for both forward execution and inverse (undo) execution.
 */
export function applyOpToPlay(draft: Play, op: Op): void {
  switch (op.type) {
    case 'OP_MOVE_PLAYER': {
      const player = draft.players.find(p => p.id === op.playerId);
      if (player) {
        player.position = op.after;
        draft.semanticDirty = true;
        draft.version += 1;
      }
      break;
    }
    case 'OP_SET_ROUTE': {
      draft.routes = draft.routes.filter(r => r.playerId !== op.playerId);
      if (op.after) {
        draft.routes.push(op.after);
      }
      draft.semanticDirty = true;
      draft.version += 1;
      break;
    }
    case 'OP_UPDATE_METADATA': {
      Object.assign(draft, op.after);
      draft.semanticDirty = true;
      draft.version += 1;
      break;
    }
    case 'OP_SET_FORMATION': {
      // destructive overwrite
      Object.assign(draft, op.after);
      draft.version += 1;
      break;
    }
  }
}

/**
 * Compaction logic: When history exceeds bounds, "crush" the oldest 50% 
 * into the base snapshot to reclaim memory.
 */
export function compactHistory(history: PlayHistory): PlayHistory {
  if (history.undoStack.length < 100) return history;

  const toProcess = history.undoStack.slice(0, 50);
  const remaining = history.undoStack.slice(50);

  // We need to apply these to the base snapshot in a deep way.
  // For simplicity here, we assume the baseSnapshot is updated.
  // In a real implementation, you'd use immer's produce or similar.
  const newBase = JSON.parse(JSON.stringify(history.baseSnapshot));
  
  toProcess.forEach(op => {
    applyOpToPlay(newBase, op);
  });

  return {
    ...history,
    baseSnapshot: newBase,
    undoStack: remaining
  };
}
