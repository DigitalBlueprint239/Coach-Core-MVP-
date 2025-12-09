
export type FormationId = string;
export type RouteId = string;
export type ConceptId = string;
export type CoverageId = string;

export interface Formation {
  formation_id: FormationId;
  formation_name: string;     // e.g. 'Trips Left'
  personnel: string;          // e.g. '10', '11', '12', '20', etc.
  alignment: {
    left_side: string[];      // position labels: ['Z','Y','H']
    right_side: string[];     // position labels: ['X']
    backfield: string[];      // e.g. ['RB']
  };
  spacing: {
    wr_splits: number[];      // yards from the tackle (approx 2.4 yds from center)
    ol_splits: number[];      // yards between OL
    rb_depth: number;         // depth behind LOS in yards
  };
  strength: 'left' | 'right' | 'balanced';
  coverage_stress_points: string[]; // descriptive labels
}

export interface Route {
  route_id: RouteId;
  route_number: number;       // 0–9 tree number
  route_name: string;         // 'Slant', 'Go', 'Post', etc.
  depth_yards: number;        // ideal depth at break
  break_direction: 'inside' | 'outside' | 'vertical' | 'stop';
  stem: string;               // e.g. 'vertical_3_steps'
  timing_second: number;      // ideal time from snap
  release_type?: string;      // e.g. 'inside_aggressive'
  key_coaching_points?: string[];
  effective_vs_coverage?: string[];
  weak_vs_coverage?: string[];
  tags?: string[];            // e.g. ['quick', 'short', 'man_beater']
}

export interface ConceptCoreRoute {
  player: string;   // e.g. 'slot_right', 'outside_left'
  route: RouteId | string;
  depth?: number;
}

export interface Concept {
  concept_id: ConceptId;
  concept_name: string;        // 'Mesh', 'Smash'
  core_routes: ConceptCoreRoute[];
  spacing?: {
    vertical_separation?: number[];    // per route depth separation
    horizontal_separation?: number[];  // per route width separation
    triangle_concept?: boolean;
  };
  read_progression?: string[]; // route roles or players in order
  key_defenders?: string[];    // e.g. ['mike_linebacker','strong_safety']
  best_vs?: string[];          // coverage types
  weak_vs?: string[];
  qb_key?: string;             // e.g. 'middle_field_safety'
  coaching_cue?: string;
}

export interface SpacingRule {
  rule_id: string;
  rule_type: 'spacing_constraint';
  parameter: 'vertical_separation_yards' | 'horizontal_separation_yards';
  min_value: number;
  max_value: number;
  violation_outcome: string;   // descriptive label
  correction: string;          // human-readable suggestion
}

export interface TimingRule {
  timing_id: string;
  drop_type: 'three_step' | 'five_step' | 'seven_step' | 'play_action';
  drop_duration_seconds: number;
  route_numbers_allowed: number[]; // route tree numbers allowed in that family
}

export interface Motion {
  motion_id: string;
  motion_type: 'jet' | 'orbit' | 'yoyo' | 'rb_fast_flow' | 'shift';
  starting_position: string;   // e.g. 'outside_right'
  ending_position: string;     // e.g. 'slot_left'
  snap_timing: 'pre' | 'at_destination' | 'mid_motion';
  objectives?: string[];       // e.g. ['create_leverage','ID_coverage']
}

export interface Progression {
  progression_id: string;
  progression_type: 'pure' | 'coverage_based';
  primary_read: { player: string; route: string; defender_key?: string };
  secondary_read?: { player: string; route: string; defender_key?: string };
  tertiary_read?: { player: string; route: string; defender_key?: string };
  checkdown?: { player: string; route: string };
}
