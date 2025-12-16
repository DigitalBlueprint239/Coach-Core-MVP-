
import { Formation, Route, Concept, SpacingRule, TimingRule } from './schema';

export const formations: Formation[] = [
  {
    formation_id: 'trips_left_11_engine',
    formation_name: 'Trips Left (Engine)',
    personnel: '11',
    alignment: {
      left_side: ['Z', 'Y', 'H'],
      right_side: ['X'],
      backfield: ['RB'],
    },
    spacing: {
      wr_splits: [5, 7, 12], // Yards from tackle
      ol_splits: [1.2, 1.2, 1.2, 1.2],
      rb_depth: 5.5,
    },
    strength: 'left',
    coverage_stress_points: ['trips_overload', 'boundary_isolation'],
  },
  {
    formation_id: 'doubles_right_11_engine',
    formation_name: 'Doubles Right (Engine)',
    personnel: '11',
    alignment: {
      left_side: ['X', 'H'],
      right_side: ['Y', 'Z'],
      backfield: ['RB'],
    },
    spacing: {
      wr_splits: [6, 12, 6, 12], // L_In, L_Out, R_In, R_Out (Approx mapping)
      ol_splits: [1.2, 1.2, 1.2, 1.2],
      rb_depth: 5.5,
    },
    strength: 'balanced',
    coverage_stress_points: ['horizontal_stretch', 'middle_read'],
  },
  {
    formation_id: 'empty_right_10_engine',
    formation_name: 'Empty Right (Engine)',
    personnel: '10',
    alignment: {
      left_side: ['X', 'H'],
      right_side: ['Y', 'Z', 'RB'], // RB flexed out
      backfield: [],
    },
    spacing: {
      wr_splits: [6, 12, 4, 8, 14],
      ol_splits: [1.2, 1.2, 1.2, 1.2],
      rb_depth: 0,
    },
    strength: 'right',
    coverage_stress_points: ['five_wide_spread', 'quick_game_isolation'],
  }
];

export const routes: Route[] = [
  // --- 0: HITCH (Quick Stop) ---
  {
    route_id: 'hitch_0',
    route_number: 0,
    route_name: 'Hitch',
    depth_yards: 6, 
    break_direction: 'stop',
    stem: 'vertical_3_steps',
    timing_second: 1.6,
    tags: ['quick', 'short', 'access_throw'],
    key_coaching_points: ['burst_off_line', 'sink_hips', 'show_numbers'],
    effective_vs_coverage: ['off_man', 'cover_3', 'cover_4'],
  },

  // --- 1: FLAT (Quick Out) ---
  {
    route_id: 'flat_1',
    route_number: 1,
    route_name: 'Flat',
    depth_yards: 3, 
    break_direction: 'outside',
    stem: 'vertical_1_step',
    timing_second: 1.4,
    tags: ['quick', 'short', 'horizontal_stretch'],
    key_coaching_points: ['speed_cut', 'do_not_drift', 'get_width'],
    effective_vs_coverage: ['man', 'cover_2'],
  },

  // --- 2: SLANT (Quick In) ---
  {
    route_id: 'slant_2',
    route_number: 2,
    route_name: 'Slant',
    depth_yards: 3, 
    break_direction: 'inside',
    stem: 'vertical_3_steps',
    timing_second: 1.8,
    release_type: 'inside_aggressive',
    tags: ['quick', 'short', 'rpo_glance', 'man_beater'],
    key_coaching_points: ['attack_inside_leverage', 'flatten_at_5', 'win_across_face'],
    effective_vs_coverage: ['man', 'blitz'],
  },

  // --- 3: COMEBACK (Deep Out & Back) ---
  {
    route_id: 'comeback_3',
    route_number: 3,
    route_name: 'Comeback',
    depth_yards: 14, 
    break_direction: 'outside',
    stem: 'vertical_push',
    timing_second: 2.8,
    tags: ['deep', 'sideline', 'boundary_throw'],
    key_coaching_points: ['sell_go_route', 'drop_hips_violently', 'work_down_stem'],
    effective_vs_coverage: ['deep_thirds', 'man'],
  },

  // --- 4: CURL (Intermediate In & Back) ---
  {
    route_id: 'curl_4',
    route_number: 4,
    route_name: 'Curl',
    depth_yards: 12,
    break_direction: 'inside', 
    stem: 'vertical_push',
    timing_second: 2.5,
    tags: ['intermediate', 'stop_route'],
    key_coaching_points: ['sell_vertical', 'come_back_to_ball', 'shield_defender'],
    effective_vs_coverage: ['cover_3', 'off_man', 'cover_4'],
  },

  // --- 5: OUT (Deep Out / Speed Out) ---
  {
    route_id: 'out_5',
    route_number: 5,
    route_name: 'Out',
    depth_yards: 10,
    break_direction: 'outside',
    stem: 'vertical_5_steps',
    timing_second: 2.4,
    tags: ['intermediate', 'sideline'],
    key_coaching_points: ['push_vertical', '90_degree_cut', 'toe_tap'],
    effective_vs_coverage: ['cover_3', 'off_man'],
  },

  // --- 6: DIG (Intermediate In / Basic) ---
  {
    route_id: 'dig_6',
    route_number: 6,
    route_name: 'Dig',
    depth_yards: 12,
    break_direction: 'inside',
    stem: 'vertical_5_steps',
    timing_second: 2.6,
    tags: ['intermediate', 'middle_field'],
    key_coaching_points: ['square_cut', 'find_window', 'keep_moving_vs_man'],
    effective_vs_coverage: ['cover_2', 'cover_4', 'man'],
  },

  // --- 7: CORNER (Flag) ---
  {
    route_id: 'corner_7',
    route_number: 7,
    route_name: 'Corner',
    depth_yards: 10, // Break point
    break_direction: 'outside',
    stem: 'vertical_stem',
    timing_second: 2.8,
    tags: ['deep', 'high_low'],
    key_coaching_points: ['stem_to_post', 'break_to_pylon', 'stack_defender'],
    effective_vs_coverage: ['cover_2', 'man'],
  },

  // --- 8: POST ---
  {
    route_id: 'post_8',
    route_number: 8,
    route_name: 'Post',
    depth_yards: 12, // Break point
    break_direction: 'inside',
    stem: 'vertical_stem',
    timing_second: 2.8,
    tags: ['deep', 'middle_field', 'touchdown_maker'],
    key_coaching_points: ['stem_outside', 'break_to_goalpost', 'cross_face_of_safety'],
    effective_vs_coverage: ['cover_2', 'cover_4', 'man'],
  },

  // --- 9: GO (Fade/Vert) ---
  {
    route_id: 'go_9',
    route_number: 9,
    route_name: 'Go',
    depth_yards: 20, 
    break_direction: 'vertical',
    stem: 'vertical_release',
    timing_second: 3.5,
    tags: ['deep', 'vertical', 'clearout'],
    key_coaching_points: ['mandatory_outside_release', 'stack_defender', 'late_hands'],
    effective_vs_coverage: ['press_man', 'cover_2_hole'],
  },

  // --- SPECIALTY: BUBBLE ---
  {
    route_id: 'bubble_screen',
    route_number: 10, 
    route_name: 'Bubble',
    depth_yards: -1, 
    break_direction: 'outside',
    stem: 'arc',
    timing_second: 1.2,
    tags: ['screen', 'rpo', 'perimeter'],
  },
  
  // --- SPECIALTY: WHEEL ---
  {
    route_id: 'wheel_route',
    route_number: 11,
    route_name: 'Wheel',
    depth_yards: 15,
    break_direction: 'vertical', 
    stem: 'flat_then_vertical',
    timing_second: 3.5,
    tags: ['deep', 'rub_concept'],
  }
];

export const concepts: Concept[] = [
  {
    concept_id: 'mesh_core',
    concept_name: 'Mesh',
    core_routes: [
      { player: 'any_slot', route: 'shallow_cross_5', depth: 3 },
      { player: 'any_slot', route: 'shallow_cross_5', depth: 3 },
    ],
    spacing: { triangle_concept: true },
    read_progression: ['shallow', 'shallow', 'otb_route'],
    key_defenders: ['mike_linebacker', 'strong_safety'],
    best_vs: ['man_coverage', 'tampa_2'],
    coaching_cue: 'Read the mesh: shallow cross vs man, sit in zone voids vs spot drops.',
  },
  {
    concept_id: 'smash_core',
    concept_name: 'Smash',
    core_routes: [
      { player: 'outside_wr', route: 'hitch_0', depth: 5 },
      { player: 'slot_wr', route: 'corner_7', depth: 10 }
    ],
    spacing: { vertical_separation: [5, 10] },
    key_defenders: ['cornerback'],
    coaching_cue: 'High-Low the corner. If he sinks, hit the hitch. If he squats, throw the corner.',
  },
  {
    concept_id: 'four_verts',
    concept_name: 'Four Verticals',
    core_routes: [
      { player: 'any', route: 'go_9', depth: 20 },
      { player: 'any', route: 'go_9', depth: 20 },
      { player: 'any', route: 'seam_vertical', depth: 20 },
      { player: 'any', route: 'seam_vertical', depth: 20 }
    ],
    coaching_cue: 'Stretch the defense vertically. Seam readers must identify safety rotation.',
  }
];

export const spacingRules: SpacingRule[] = [
  {
    rule_id: 'vertical_spacing_standard',
    rule_type: 'spacing_constraint',
    parameter: 'vertical_separation_yards',
    min_value: 4,
    max_value: 6,
    violation_outcome: 'route_convergence',
    correction: 'separate_routes_by_depth_4_to_6_yards',
  },
];

export const timingRules: TimingRule[] = [
  {
    timing_id: 'three_step_quick_game',
    drop_type: 'three_step',
    drop_duration_seconds: 2.0,
    route_numbers_allowed: [0, 1, 2],
  },
];
