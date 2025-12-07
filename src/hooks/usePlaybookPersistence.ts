import { useEffect } from "react";
import { PlaybookState } from "../types";

const STORAGE_KEY = "coachcore:playbook";

export function loadInitialPlaybook(defaultState: PlaybookState): PlaybookState {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    return parsed as PlaybookState;
  } catch {
    return defaultState;
  }
}

export function usePersistPlaybook(state: PlaybookState) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);
}
