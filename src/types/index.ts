/**
 * COACH CORE - TACTICAL TYPE SYSTEM (v9.0)
 * All spatial data is stored in Yards. 
 */

export interface FieldPosition {
  /** Horizontal yards from center (neg = left, pos = right, 0 = ball) */
  fieldX: number; 
  /** Vertical yards from Line of Scrimmage (neg = downfield, pos = backfield, 0 = LOS) */
  fieldY: number; 
}

// Added Position for canvas-level interactions
export interface Position {
  x: number;
  y: number;
}

export type PlayerRole = 'QB' | 'RB' | 'FB' | 'WR' | 'TE' | 'OL' | 'C' | 'DEF';

export interface RoutePoint {
  id: string;
  /** Yards relative to the player's starting fieldX */
  relX: number; 
  /** Yards relative to the player's starting fieldY */
  relY: number; 
}

export interface Route {
  id: string;
  playerId: string;
  points: RoutePoint[];
  label?: string;
  color?: string;
}

export interface Player {
  id: string;
  label: string;
  role: PlayerRole | string;
  side: 'offense' | 'defense';
  /** THE SINGLE SOURCE OF TRUTH (Yards) */
  position: FieldPosition;
  onLine?: boolean;
  isEligible?: boolean;
}

export interface Play {
  id: string;
  name: string;
  formationId: string;
  players: Player[];
  routes: Route[];
  /** Current field location (0-100) */
  yardLine: number;
  hashPosition: 'left' | 'middle' | 'right';
  notes?: string;

  // PHASE 5: SEMANTICS
  offensiveFamilies?: string[];
  coreConcepts?: string[];
  tags?: string[];
}

export interface PlaybookSnapshot {
  plays: Play[];
  activePlayId: string | null;
}

export interface PlaybookState {
  activePlayId: string | null;
  plays: Play[];
  history: PlaybookSnapshot[];
  future: PlaybookSnapshot[];
  version: number;
}

export type PlayerId = string;