
export interface FieldPosition {
  fieldX: number; // Horizontal yards from center (neg = left, pos = right, 0 = ball)
  fieldY: number; // Vertical yards from LOS (neg = downfield, pos = backfield, 0 = LOS)
}

// Position remains for canvas-level interactions only (e.g., event coords)
export interface Position {
  x: number;
  y: number;
}

export type PlayerRole = 'QB' | 'RB' | 'FB' | 'WR' | 'TE' | 'OL' | 'C' | 'DEF';

export interface RoutePoint {
  id: string;
  relX: number; // Yards relative to player start position.fieldX
  relY: number; // Yards relative to player start position.fieldY
}

export interface Route {
  id: string;
  playerId: string;
  points: RoutePoint[];
  label?: string;
  color?: string;
}

export interface Collaborator {
  clientId: string;
  name: string;
  role: string;
  fieldX: number;
  fieldY: number;
  color: string;
  lastSeen: number;
}

export interface Player {
  id: string;
  label: string;
  role: PlayerRole | string;
  side: 'offense' | 'defense';
  position: FieldPosition; // v9.0 Strict Yard-based Source of Truth
  onLine?: boolean;
  isEligible?: boolean;
  lockedBy?: string;
}

export interface Play {
  id: string;
  name: string;
  formationId: string;
  players: Player[];
  routes: Route[];
  yardLine: number;
  hashPosition: 'left' | 'middle' | 'right';
  notes?: string;
  semanticDirty: boolean;
  version: number;
  offensiveFamilies?: string[];
  coreConcepts?: string[];
  tags?: string[];
}

export type OpType = 'OP_MOVE_PLAYER' | 'OP_SET_ROUTE' | 'OP_UPDATE_METADATA' | 'OP_SET_FORMATION';

export interface Op {
  type: OpType;
  playId: string;
  clientId: string;
  timestamp: number;
  playerId?: string;
  before: any;
  after: any;
}

export interface PlayHistory {
  baseSnapshot: Play;
  undoStack: Op[];
  redoStack: Op[];
}

export interface PlaybookState {
  activePlayId: string | null;
  plays: Play[];
  history: Record<string, PlayHistory>;
  collaborators: Record<string, Collaborator>;
  myClientId: string;
  version: number;
}
