import { FormationShell, AlignmentRule } from '../types/formations';
import { Player, Play, PlayerRole } from '../types';
import { formationCatalog } from './formationCatalog';
import {
  legalizeFormation,
  sanitizeCoordinates,
} from './formationRules';
import { featureFlags } from '../config/featureFlags';
import { loadOffensiveEngineData } from '../engine/offense/engine';
import { Formation } from '../engine/offense/schema';

// Field Configuration (US High School Standard)
const FIELD_WIDTH_YARDS = 53.33;
const HASH_OFFSET_YARDS = 17.78; 
const NUMBERS_OFFSET_YARDS = 9;  // From Sideline

export const DEFAULT_LOS_RELATIVE_Y = 0.6; 

// --- DEFENSE GENERATION ---

export function generateStandardDefense(
  fieldWidth: number,
  fieldHeight: number,
  lineOfScrimmageY: number
): Player[] {
    // 4-2-5 Nickel default
    const pixelsPerYard = fieldWidth / FIELD_WIDTH_YARDS;
    const centerX = fieldWidth / 2;
    // Defense aligns "above" the LOS (smaller Y value)
    const los = lineOfScrimmageY;

    // Helper for Y depth (upwards/negative relative to LOS for defense)
    const depth = (yds: number) => los - (yds * pixelsPerYard);
    
    // Helper for X offset (from center)
    const offsetX = (yds: number) => centerX + (yds * pixelsPerYard);

    return [
        // DL
        { label: 'DE', role: 'DL', position: { x: offsetX(-4), y: depth(1) } },
        { label: 'DT', role: 'DL', position: { x: offsetX(-1), y: depth(1) } },
        { label: 'DT', role: 'DL', position: { x: offsetX(1), y: depth(1) } },
        { label: 'DE', role: 'DL', position: { x: offsetX(4), y: depth(1) } },
        
        // LB
        { label: 'W', role: 'LB', position: { x: offsetX(-4.5), y: depth(5) } }, // Will
        { label: 'M', role: 'LB', position: { x: offsetX(0), y: depth(5) } },   // Mike
        { label: 'S', role: 'LB', position: { x: offsetX(4.5), y: depth(5) } },  // Sam (Nickel)

        // DB
        { label: 'CB', role: 'DB', position: { x: offsetX(-18), y: depth(6) } },
        { label: 'FS', role: 'DB', position: { x: offsetX(-6), y: depth(12) } },
        { label: 'SS', role: 'DB', position: { x: offsetX(6), y: depth(10) } },
        { label: 'CB', role: 'DB', position: { x: offsetX(18), y: depth(6) } },
    ].map(p => ({
        id: `def-${p.label}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        label: p.label,
        role: p.role as PlayerRole,
        side: 'defense',
        position: p.position,
        onLine: false,
        isEligible: false
    }));
}

// --- ENGINE INTEGRATION HELPERS ---

// Adapter: Converts Engine Formation to Legacy FormationShell so current UI works
function adaptEngineFormationToShell(engineFormation: Formation): FormationShell {
  const alignmentRules: Record<string, AlignmentRule> = {
    // Standard Center always present
    C: { side: 'middle', reference: 'ball', offsetYards: 0, depthYards: 0, stance: 'on_los' },
    LT: { side: 'left', reference: 'ball', offsetYards: 2.4, depthYards: 0, stance: 'on_los' },
    RT: { side: 'right', reference: 'ball', offsetYards: 2.4, depthYards: 0, stance: 'on_los' },
    LG: { side: 'left', reference: 'ball', offsetYards: 1.2, depthYards: 0, stance: 'on_los' },
    RG: { side: 'right', reference: 'ball', offsetYards: 1.2, depthYards: 0, stance: 'on_los' },
  };

  // 1. Adapt Receivers/Backs
  
  // Left Side
  engineFormation.alignment.left_side.forEach((label, idx) => {
     const splitFromTackle = engineFormation.spacing.wr_splits[idx] || 5;
     // Convert Tackle-relative to Ball-relative (Tackle is ~2.4y from ball)
     const offset = 2.4 + splitFromTackle;
     
     alignmentRules[label] = {
       side: 'left',
       reference: 'ball',
       offsetYards: offset,
       depthYards: label === 'Z' || label === 'H' ? 1 : 0, // Simplified depth logic
       stance: label === 'X' ? 'on_los' : 'off_los'
     };
  });

  // Right Side
  // Calculate offset index start for right side based on how many were on the left
  const leftCount = engineFormation.alignment.left_side.length;
  
  engineFormation.alignment.right_side.forEach((label, idx) => {
     // Safely index into wr_splits, falling back to a default if array is short
     const splitFromTackle = engineFormation.spacing.wr_splits[leftCount + idx] || 5;
     const offset = 2.4 + splitFromTackle;
     
     alignmentRules[label] = {
       side: 'right',
       reference: 'ball',
       offsetYards: offset,
       depthYards: label === 'Z' || label === 'H' ? 1 : 0,
       stance: label === 'X' || label === 'Y' ? 'on_los' : 'off_los' 
     };
  });

  // Backfield
  engineFormation.alignment.backfield.forEach((label) => {
    alignmentRules[label] = {
      side: 'middle', 
      reference: 'ball',
      offsetYards: 0,
      depthYards: engineFormation.spacing.rb_depth,
      stance: 'backfield'
    };
  });
  
  // QB
  alignmentRules['QB'] = {
    side: 'middle',
    reference: 'ball',
    offsetYards: 0,
    depthYards: engineFormation.formation_id.includes('empty') || engineFormation.formation_id.includes('gun') ? 5 : 1,
    stance: 'backfield'
  };

  return {
    id: engineFormation.formation_id,
    name: engineFormation.formation_name,
    family: 'doubles', // Generic for engine fallback
    category: 'spread', // Default engine formations to Spread
    personnel: engineFormation.personnel,
    alignmentRules
  };
}

export function getFormationById(id: string): FormationShell | undefined {
  // 1. Try Engine if enabled
  if (featureFlags.offensiveEngineEnabled && featureFlags.offensiveEngineFormationAlignment) {
    const engineData = loadOffensiveEngineData();
    const engineFormation = engineData.formations.find(f => f.formation_id === id);
    if (engineFormation) {
      return adaptEngineFormationToShell(engineFormation);
    }
  }

  // 2. Fallback to Legacy Catalog
  return formationCatalog.find((f) => f.id === id);
}

function yardsToPx(yards: number, pixelsPerYard: number): number {
  return yards * pixelsPerYard;
}

/**
 * SMART ALIGNMENT ENGINE
 * Calculates X position based on "Football Brain" logic.
 * Adapts to Hash Position (Field vs Boundary).
 */
function calculateX(
  rule: AlignmentRule,
  fieldWidthPx: number,
  pixelsPerYard: number,
  hashPosition: 'left' | 'middle' | 'right'
): number {
  const widthYards = FIELD_WIDTH_YARDS;
  let refX_Yards = 0;

  // 1. Determine Ball Location based on Hash
  let ballX_Yards = widthYards / 2;
  if (hashPosition === 'left') ballX_Yards = HASH_OFFSET_YARDS;
  if (hashPosition === 'right') ballX_Yards = widthYards - HASH_OFFSET_YARDS;

  // 2. Resolve Reference Point
  switch (rule.reference) {
    case 'ball':
      refX_Yards = ballX_Yards;
      break;
    case 'hash':
      if (rule.side === 'left') {
        refX_Yards = HASH_OFFSET_YARDS;
      } else if (rule.side === 'right') {
        refX_Yards = widthYards - HASH_OFFSET_YARDS;
      } else {
        refX_Yards = ballX_Yards;
      }
      break;
    case 'numbers':
      refX_Yards =
        rule.side === 'left'
          ? NUMBERS_OFFSET_YARDS
          : widthYards - NUMBERS_OFFSET_YARDS;
      break;
  }

  // 3. Smart Compression Logic (Field vs Boundary)
  let offset = rule.offsetYards;
  let compressionFactor = 1.0;

  const isLeftBoundary = hashPosition === 'left' && rule.side === 'left';
  const isRightBoundary = hashPosition === 'right' && rule.side === 'right';

  const isLeftField = hashPosition === 'right' && rule.side === 'left';
  const isRightField = hashPosition === 'left' && rule.side === 'right';

  if (isLeftBoundary || isRightBoundary) {
    if (rule.reference === 'numbers' || rule.offsetYards > 5) {
      compressionFactor = 0.7;
    } else {
      compressionFactor = 0.85;
    }
  } else if (isLeftField || isRightField) {
    compressionFactor = 1.2;
  }

  let finalX_Yards: number;

  if (rule.side === 'left') {
    finalX_Yards = refX_Yards - offset * compressionFactor;
  } else if (rule.side === 'right') {
    finalX_Yards = refX_Yards + offset * compressionFactor;
  } else {
    // Fallback if side is "middle" or unexpected
    finalX_Yards = refX_Yards;
  }

  return yardsToPx(finalX_Yards, pixelsPerYard);
}

export function alignPlayersForFormation(
  formation: FormationShell,
  fieldWidth: number,
  fieldHeight: number,
  lineOfScrimmageY: number,
  hashPosition: 'left' | 'middle' | 'right' = 'middle'
): Player[] {
  const pixelsPerYard = fieldWidth / FIELD_WIDTH_YARDS;

  const rawPlayers = Object.entries(formation.alignmentRules).map(([label, r]) => {
    const rule = r as AlignmentRule;
    const x = calculateX(rule, fieldWidth, pixelsPerYard, hashPosition);
    const y = lineOfScrimmageY + yardsToPx(rule.depthYards, pixelsPerYard);
    
    // Determine strict semantic role
    const role = label as PlayerRole; 
    const isOffense = true; 
    const onLine = rule.stance === 'on_los';

    return {
      id: `${label}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      label,
      role,
      side: isOffense ? 'offense' : 'defense',
      position: { x, y },
      onLine,
      isEligible: false, // Will be set by legalizer
    } as Player;
  });

  // Run the Brain: Sanitize & Legalize
  const sanitized = sanitizeCoordinates(rawPlayers, fieldWidth, fieldHeight);
  return legalizeFormation(sanitized);
}

export function createPlayFromFormation(
  formationId: string,
  fieldWidth: number,
  fieldHeight: number,
  name = "New Play"
): Play {
  const formation = getFormationById(formationId) || formationCatalog[0];
  
  const lineOfScrimmageY = fieldHeight * DEFAULT_LOS_RELATIVE_Y;
  
  // 1. Generate Offense
  const offense = alignPlayersForFormation(formation, fieldWidth, fieldHeight, lineOfScrimmageY, 'middle');
  
  // 2. Generate Default Defense
  const defense = generateStandardDefense(fieldWidth, fieldHeight, lineOfScrimmageY);

  return {
    id: `play-${formationId}-${Date.now()}`,
    name: name === "New Play" ? formation.name : name,
    formationId: formation.id,
    players: [...offense, ...defense],
    routes: [],
    lineOfScrimmageY,
    hashPosition: 'middle',
    yardLine: 25,
  };
}