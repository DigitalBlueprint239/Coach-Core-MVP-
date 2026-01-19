/**
 * Strategic Debug Logger
 * 
 * Toggle with: window.DEBUG_COACH.enable() / .disable()
 */

type LogLevel = 'input' | 'state' | 'render' | 'ai' | 'perf';

interface DebugConfig {
  enabled: boolean;
  levels: Record<LogLevel, boolean>;
  snapshots: boolean;
}

const DEFAULT_CONFIG: DebugConfig = {
  enabled: false,
  levels: {
    input: true,    // Pointer/touch events
    state: true,    // Reducer actions
    render: false,  // Render cycles (noisy)
    ai: true,       // AI service calls
    perf: true,     // Performance timings
  },
  snapshots: true,  // Deep clone objects for logging
};

let config: DebugConfig = { ...DEFAULT_CONFIG };

if (typeof window !== 'undefined') {
  const saved = localStorage.getItem('DEBUG_COACH');
  if (saved === 'true') {
    config.enabled = true;
  }
}

export function debugLog(level: LogLevel, message: string, data?: any): void {
  if (!config.enabled || !config.levels[level]) return;

  const prefix = `[Coach:${level.toUpperCase()}]`;
  const timestamp = new Date().toISOString().split('T')[1].slice(0, -1);

  if (data !== undefined) {
    const snapshot = config.snapshots ? JSON.parse(JSON.stringify(data)) : data;
    console.log(`${prefix} ${timestamp} ${message}`, snapshot);
  } else {
    console.log(`${prefix} ${timestamp} ${message}`);
  }
}

export const logInput = (event: string, data: any) => debugLog('input', event, data);
export const logState = (action: string, payload: any, nextState?: any) => debugLog('state', `Action: ${action}`, { payload, nextState });
export const logAI = (event: string, data: any) => debugLog('ai', event, data);

export const DebugCoach = {
  enable: () => {
    config.enabled = true;
    localStorage.setItem('DEBUG_COACH', 'true');
    console.log('[DEBUG_COACH] Enabled');
  },
  disable: () => {
    config.enabled = false;
    localStorage.removeItem('DEBUG_COACH');
    console.log('[DEBUG_COACH] Disabled');
  },
  status: () => console.log('[DEBUG_COACH] Config:', config),
};

if (typeof window !== 'undefined') {
  (window as any).DEBUG_COACH = DebugCoach;
}
