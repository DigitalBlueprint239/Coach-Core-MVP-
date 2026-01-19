import { FormationShell, AlignmentRule } from '../types/formations';
import { Player, Play, PlayerRole } from '../types';
import { formationCatalog } from './formationCatalog';
import { legalizeFormation, sanitizeCoordinates } from './formationRules';
import { CoordinateConverter, FIELD } from '../utils/CoordinateConverter';

const NUMBERS_OFFSET_YARDS = 9;

export function getFormationById(id: string): FormationShell | undefined {
  return formationCatalog.find((f) => f.id === id);
}

export function generateStandardDefense(): Player[] {
    return [
        { label: 'DE', role: 'DEF', fieldX: -4, fieldY: -1 },
        { label: 'DT', role: 'DEF', fieldX: -1.5, fieldY: -1 },
        { label: 'DT', role: 'DEF', fieldX: 1.5, fieldY: -1 },
        { label: 'DE', role: 'DEF', fieldX: 4, fieldY: -1 },
        { label: 'W', role: 'DEF', fieldX: -6, fieldY: -5 }, 
        { label: 'M', role: 'DEF', fieldX: 0, fieldY: -5 },   
        { label: 'S', role: 'DEF', fieldX: 6, fieldY: -5 }, 
        { label: 'CB', role: 'DEF', fieldX: -18, fieldY: -6 },
        { label: 'FS', role: 'DEF', fieldX: -6, fieldY: -12 },
        { label: 'SS', role: 'DEF', fieldX: 10, fieldY: -10 },
        { label: 'CB', role: 'DEF', fieldX: 18, fieldY: -6 },
    ].map(p => ({
        id: `def-${p.label}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        label: p.label,
        role: p.role as PlayerRole,
        side: 'defense',
        position: { fieldX: p.fieldX, fieldY: p.fieldY },
        onLine: false,
        isEligible: false
    } as Player));
}

function calculateFieldX(
  rule: AlignmentRule,
  hashPosition: 'left' | 'middle' | 'right'
): number {
  const HASH_YARDS_FROM_CENTER = (FIELD.WIDTH_YARDS / 2) - 17.78;
  
  let ballX = 0;
  if (hashPosition === 'left') ballX = -HASH_YARDS_FROM_CENTER;
  if (hashPosition === 'right') ballX = HASH_YARDS_FROM_CENTER;

  let refX = ballX;
  if (rule.reference === 'hash') {
    refX = rule.side === 'left' ? -HASH_YARDS_FROM_CENTER : HASH_YARDS_FROM_CENTER;
  } else if (rule.reference === 'numbers') {
    const NUMBERS_YARDS_FROM_CENTER = (FIELD.WIDTH_YARDS / 2) - NUMBERS_OFFSET_YARDS;
    refX = rule.side === 'left' ? -NUMBERS_YARDS_FROM_CENTER : NUMBERS_YARDS_FROM_CENTER;
  }

  return rule.side === 'left' ? refX - rule.offsetYards : refX + rule.offsetYards;
}

export function alignPlayersForFormation(
  formation: FormationShell,
  hashPosition: 'left' | 'middle' | 'right' = 'middle'
): Player[] {
  const rawPlayers = Object.entries(formation.alignmentRules).map(([label, rule]) => {
    const fieldX = calculateFieldX(rule, hashPosition);
    const fieldY = rule.depthYards;
    
    return {
      id: `${label}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      label,
      role: label as PlayerRole,
      side: 'offense',
      position: { fieldX, fieldY },
      onLine: rule.stance === 'on_los',
      isEligible: false,
    } as Player;
  });

  const sanitized = sanitizeCoordinates(rawPlayers);
  return legalizeFormation(sanitized);
}

export function createPlayFromFormation(
  formationId: string,
  name = "New Play",
  startYardLine = 25
): Play {
  const formation = getFormationById(formationId) || formationCatalog[0];
  const offense = alignPlayersForFormation(formation, 'middle');
  const defense = generateStandardDefense();

  return {
    id: `play-${formationId}-${Date.now()}`,
    name: name === "New Play" ? formation.name : name,
    formationId: formation.id,
    players: [...offense, ...defense],
    routes: [],
    hashPosition: 'middle',
    yardLine: startYardLine,
  };
}