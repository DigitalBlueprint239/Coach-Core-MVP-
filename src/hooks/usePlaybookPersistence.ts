import { useEffect } from "react";
import { PlaybookState, PlaybookSnapshot, Play } from "../types";

const STORAGE_KEY = "coachcore:playbook";
const SCHEMA_VERSION = 9.0;
const MINIMUM_SUPPORTED_VERSION = 9.0;

/**
 * Deep validation to ensure PlaybookSnapshot has the correct structure
 */
function isValidPlaybookSnapshot(snapshot: any): snapshot is PlaybookSnapshot {
  if (!snapshot || typeof snapshot !== "object") return false;

  // Check activePlayId
  if (snapshot.activePlayId !== null && typeof snapshot.activePlayId !== "string") {
    return false;
  }

  // Check plays is an array
  if (!Array.isArray(snapshot.plays)) return false;

  return true;
}

/**
 * Deep validation to ensure Play has required fields
 */
function isValidPlay(play: any): play is Play {
  if (!play || typeof play !== "object") return false;

  // Required fields
  if (typeof play.id !== "string") return false;
  if (typeof play.name !== "string") return false;
  if (typeof play.formationId !== "string") return false;
  if (!Array.isArray(play.players)) return false;
  if (!Array.isArray(play.routes)) return false;
  if (typeof play.yardLine !== "number") return false;
  if (!["left", "middle", "right"].includes(play.hashPosition)) return false;

  return true;
}

/**
 * Validates structural integrity of persisted state.
 * Checks deep structure of history and future arrays.
 */
function isValidSchema(state: any): state is PlaybookState {
  if (!state || typeof state !== "object") return false;

  // 1. Version Check
  if (typeof state.version !== "number" || state.version < MINIMUM_SUPPORTED_VERSION) {
    console.warn(`[Persistence] Invalid version: ${state.version}. Expected >= ${MINIMUM_SUPPORTED_VERSION}`);
    return false;
  }

  // 2. ActivePlayId Check
  if (state.activePlayId !== null && typeof state.activePlayId !== "string") {
    console.warn("[Persistence] Invalid activePlayId type");
    return false;
  }

  // 3. Plays Integrity - must be array of valid plays
  if (!Array.isArray(state.plays)) {
    console.warn("[Persistence] Invalid plays: must be array");
    return false;
  }

  // Validate each play
  for (const play of state.plays) {
    if (!isValidPlay(play)) {
      console.warn("[Persistence] Invalid play structure detected");
      return false;
    }
  }

  // 4. History Integrity - must be array of PlaybookSnapshots, NOT Record
  if (!Array.isArray(state.history)) {
    console.warn(`[Persistence] Invalid history type: ${typeof state.history}. Expected array, got ${Array.isArray(state.history) ? 'array' : typeof state.history}`);
    return false;
  }

  // Validate each history snapshot
  for (const snapshot of state.history) {
    if (!isValidPlaybookSnapshot(snapshot)) {
      console.warn("[Persistence] Invalid history snapshot detected");
      return false;
    }
  }

  // 5. Future Integrity - must be array of PlaybookSnapshots
  if (!Array.isArray(state.future)) {
    console.warn(`[Persistence] Invalid future type: ${typeof state.future}. Expected array`);
    return false;
  }

  // Validate each future snapshot
  for (const snapshot of state.future) {
    if (!isValidPlaybookSnapshot(snapshot)) {
      console.warn("[Persistence] Invalid future snapshot detected");
      return false;
    }
  }

  return true;
}

/**
 * Attempts to migrate old/incompatible state structures to current schema.
 * Returns migrated state or null if migration is not possible.
 */
function migrateState(state: any, defaultState: PlaybookState): PlaybookState | null {
  if (!state || typeof state !== "object") return null;

  console.log("[Persistence] Attempting state migration...");

  try {
    // Start with a clean base
    const migrated: any = {
      version: SCHEMA_VERSION,
      activePlayId: null,
      plays: [],
      history: [],
      future: []
    };

    // Migrate activePlayId
    if (typeof state.activePlayId === "string" || state.activePlayId === null) {
      migrated.activePlayId = state.activePlayId;
    }

    // Migrate plays
    if (Array.isArray(state.plays)) {
      migrated.plays = state.plays.filter(isValidPlay);
      if (migrated.plays.length === 0) {
        // No valid plays, use default
        migrated.plays = defaultState.plays;
        migrated.activePlayId = defaultState.activePlayId;
      }
    } else {
      // No valid plays array, use default
      migrated.plays = defaultState.plays;
      migrated.activePlayId = defaultState.activePlayId;
    }

    // Migrate history - if it's a Record (old structure), convert to empty array
    if (Array.isArray(state.history)) {
      migrated.history = state.history.filter(isValidPlaybookSnapshot);
    } else if (state.history && typeof state.history === "object" && !Array.isArray(state.history)) {
      // Old Record-based history structure - reset to empty
      console.log("[Persistence] Converting old Record-based history to array");
      migrated.history = [];
    } else {
      migrated.history = [];
    }

    // Migrate future
    if (Array.isArray(state.future)) {
      migrated.future = state.future.filter(isValidPlaybookSnapshot);
    } else {
      migrated.future = [];
    }

    console.log("[Persistence] Migration successful");
    return migrated as PlaybookState;
  } catch (error) {
    console.error("[Persistence] Migration failed:", error);
    return null;
  }
}

/**
 * Loads and validates state from localStorage.
 * Performs migration if needed. Falls back to default state if validation/migration fails.
 */
export function loadInitialPlaybook(defaultState: PlaybookState): PlaybookState {
  if (typeof window === "undefined") return defaultState;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      console.log("[Persistence] No stored state found, using defaults");
      return defaultState;
    }

    const parsed = JSON.parse(raw);

    // Try validation first
    if (isValidSchema(parsed)) {
      console.log("[Persistence] Successfully loaded and validated state from localStorage");
      return parsed as PlaybookState;
    }

    // Validation failed, try migration
    console.warn("[Persistence] Schema validation failed, attempting migration");
    const migrated = migrateState(parsed, defaultState);

    if (migrated && isValidSchema(migrated)) {
      console.log("[Persistence] Migration successful, saving migrated state");
      // Save the migrated state back to localStorage
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }

    // Migration failed, reset to defaults
    console.warn("[Persistence] Migration failed, resetting to default state");
    window.localStorage.removeItem(STORAGE_KEY);
    return defaultState;

  } catch (error) {
    console.error("[Persistence] Fatal error during hydration:", error);
    // Clear corrupted data
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // Ignore cleanup errors
    }
    return defaultState;
  }
}

/**
 * Persists state to localStorage on every change.
 * Validates before saving to prevent persisting corrupted state.
 */
export function usePersistPlaybook(state: PlaybookState) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      // Validate before saving
      if (!isValidSchema(state)) {
        console.error("[Persistence] Refusing to persist invalid state");
        return;
      }

      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("[Persistence] Failed to write to localStorage:", e);
    }
  }, [state]);
}
