import { useEffect } from "react";
import { PlaybookState } from "../types";

const STORAGE_KEY = "coachcore:playbook";
const MINIMUM_SUPPORTED_VERSION = 9.0;

/**
 * Validates structural integrity of persisted state.
 * Purges storage if legacy or poisoned structures are detected.
 */
function isValidSchema(state: any): state is PlaybookState {
  if (!state || typeof state !== 'object') return false;

  // 1. Version Check
  if (!state.version || state.version < MINIMUM_SUPPORTED_VERSION) {
    return false;
  }

  // 2. History Integrity: Must be Record, NOT Array
  if (!state.history || Array.isArray(state.history) || typeof state.history !== 'object') {
    return false;
  }

  // 3. Play Integrity
  if (!Array.isArray(state.plays)) return false;

  return true;
}

export function loadInitialPlaybook(defaultState: PlaybookState): PlaybookState {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    
    const parsed = JSON.parse(raw);
    
    if (!isValidSchema(parsed)) {
      console.warn("[Persistence] Schema mismatch detected. Resetting to defaults.");
      window.localStorage.removeItem(STORAGE_KEY);
      return defaultState;
    }
    
    return parsed as PlaybookState;
  } catch (error) {
    console.error("[Persistence] Hydration failure:", error);
    return defaultState;
  }
}

export function usePersistPlaybook(state: PlaybookState) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("[Persistence] Failed to write to localStorage", e);
    }
  }, [state]);
}