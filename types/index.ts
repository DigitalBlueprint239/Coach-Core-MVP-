export type Position = {
  x: number;
  y: number;
};

export type PlayerId = string;
export type RoutePointId = string;

export type RoutePoint = {
  id: RoutePointId;
  position: Position;
  // future: tag for break type, depth, etc.
};

export type Route = {
  id: string;
  playerId: PlayerId;
  points: RoutePoint[];
  label?: string;
};

export type Player = {
  id: PlayerId;
  label: string;        // e.g. "X", "Y", "RB"
  position: Position;
  side: "offense" | "defense";
};

export type Play = {
  id: string;
  name: string;
  formationId: string;
  players: Player[];
  routes: Route[];
};

export type PlaybookState = {
  activePlayId: string | null;
  plays: Play[];
  history: Play[];
  future: Play[];
};