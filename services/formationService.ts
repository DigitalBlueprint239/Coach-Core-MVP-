import { FormationShell, AlignmentRule } from '../types/formations';
import { Player, Play, PlayerRole } from '../types';
import { formationCatalog } from './formationCatalog';
import {
  legalizeFormation,
  sanitizeCoordinates,
  validateFormation,
} from './formationRules';

// Field Configuration (US High School Standard)
const FIELD_WIDTH_YARDS = 53.33;
const HASH_OFFSET_YARDS = 17.78; 
const NUMBERS_OFFSET_YARDS = 9;  // From Sideline

export const DEFAULT_LOS_RELATIVE_Y = 0.6; 

export function getFormationById(id: string): FormationShell | undefined {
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
      // Reference the NEAREST hash for "hash" ref in alignment rules usually implies the hash on that side
      if (rule.side === 'left') {
         refX_Yards = HASH_OFFSET_YARDS;
      } else if (rule.side === 'right') {
         refX_Yards = widthYards - HASH_OFFSET_YARDS;
      } else {
         refX_Yards = ballX_Yards;
      }
      break;
    case 'numbers':
      // Numbers are fixed relative to sidelines
      refX_Yards = rule.side === 'left' ? NUMBERS_OFFSET_YARDS : (widthYards - NUMBERS_OFFSET_YARDS);
      break;
  }

  // 3. Smart Compression Logic (Field vs Boundary)
  let offset = rule.offsetYards;
  let compressionFactor = 1.0;

  // Determine if we are in a compressed zone (Short side of field)
  const isLeftBoundary = hashPosition === 'left' && rule.side === 'left';
  const isRightBoundary = hashPosition === 'right' && rule.side === 'right';
  
  // Determine if we are in a wide zone (Field side)
  const isLeftField = hashPosition === 'right' && rule.side === 'left';
  const isRightField = hashPosition === 'left' && rule.side === 'right';

  // Apply logic: Boundary players compress splits to fit. Field players widen splits to use space.
  if (isLeftBoundary || isRightBoundary) {
    // Check if it's a "wide" alignment that needs help
    if (rule.reference === 'numbers' || rule.offsetYards > 5) {
      compressionFactor = 0.7; // Significant compression
    } else {
      compressionFactor = 0.85; // Slight compression for interior
    }
  } else if (isLeftField || isRightField) {
    compressionFactor = 1.2; // Use the space!
  }

  // Apply Offset
  let finalX_Yards = 0;
  if (rule.side === 'left') {
    finalX_Yards = refX_Yards - (offset * compressionFactor);
  } else {
    finalX_Yards = refX_Yards + (offset * compressionFactor);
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
  const players = alignPlayersForFormation(formation, fieldWidth, fieldHeight, lineOfScrimmageY, 'middle');

  return {
    id: `play-${formationId}-${Date.now()}`,
    name: name === "New Play" ? formation.name : name,
    formationId: formation.id,
    players,
    routes: [],
    lineOfScrimmageY,
    hashPosition: 'middle',
    yardLine: 25,
  };
}