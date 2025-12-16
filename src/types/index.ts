export type Position = {
  x: number;
  y: number;
};

export type PlayerId = string;
export type RoutePointId = string;

export type RoutePoint = {
  id: RoutePointId;
  position: Position;
};

export type Route = {
  id: string;
  playerId: PlayerId;
  points: RoutePoint[];
  label?: string;
  color?: string;
};

// Comprehensive union of all possible roles used in Formation Brain
export type PlayerRole =
  | 'X' | 'Z' | 'Y' | 'H' | 'S' | 'W'  // Receivers/Slots
  | 'Q' | 'QB'                         // Quarterback (aliased)
  | 'R' | 'RB' | 'F' | 'FB'            // Backs
  | 'LT' | 'LG' | 'C' | 'RG' | 'RT'    // Line
  | 'DL' | 'LB' | 'DB' | 'K' | 'P';    // Defense & Special Teams

export type Player = {
  id: PlayerId;
  label: string;        // Display label (e.g. "X", "Y")
  role: PlayerRole;     // Semantic role for logic
  position: Position;
  side: "offense" | "defense";
  onLine: boolean;      // Is the player on the Line of Scrimmage?
  isEligible: boolean;  // Is the player an eligible receiver?
  number?: string;      // Jersey Number
  color?: string;       // Optional override
};

export type Play = {
  id: string;
  name: string;
  formationId: string;
  players: Player[];
  routes: Route[];
  lineOfScrimmageY: number;
  hashPosition: 'left' | 'middle' | 'right';
  yardLine: number;
};

export type PlaybookSnapshot = {
  plays: Play[];
  activePlayId: string | null;
};

export type PlaybookState = {
  activePlayId: string | null;
  plays: Play[];
  history: PlaybookSnapshot[];
  future: PlaybookSnapshot[];
};