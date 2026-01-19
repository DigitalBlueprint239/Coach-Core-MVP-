import { FormationShell, AlignmentRule } from '../types/formations';
import { Player, Play, PlayerRole } from '../types';
import { formationCatalog } from './formationCatalog';
import { legalizeFormation, sanitizeCoordinates } from './formationRules';
// Fix: Use CoordinateConverter instead of missing fieldCoordinates module
import { CoordinateConverter, CANVAS } from '../utils/CoordinateConverter';

const NEUTRAL_ZONE_YARDS = 1.0;

export function getFormationById(id: string): FormationShell | undefined {
  return formationCatalog.find((f) => f.id === id);
}

export function generateStandardDefense(): Player[] {
    // Defense yOffset is negative (downfield from ball)
    const depthToYOffset = (yds: number) => -(yds + NEUTRAL_ZONE_YARDS); 

    // Horizontal positions in YARDS from center
    const defLayout = [
        { label: 'DE', role: 'DL', x: -4, yOffset: depthToYOffset(0) },
        { label: 'DT', role: 'DL', x: -1.5, yOffset: depthToYOffset(0) },
        { label: 'DT', role: 'DL', x: 1.5, yOffset: depthToYOffset(0) },
        { label: 'DE', role: 'DL', x: 4, yOffset: depthToYOffset(0) },
        { label: 'W', role: 'LB', x: -6, yOffset: depthToYOffset(5) }, 
        { label: 'M', role: 'LB', x: 0, yOffset: depthToYOffset(5) },   
        { label: 'S', role: 'LB', x: 6, yOffset: depthToYOffset(5) }, 
        { label: 'CB', role: 'DB', x: -18, yOffset: depthToYOffset(6) },
        { label: 'FS', role: 'DB', x: -6, yOffset: depthToYOffset(12) },
        { label: 'SS', role: 'DB', x: 10, yOffset: depthToYOffset(10) },
        { label: 'CB', role: 'DB', x: 18, yOffset: depthToYOffset(6) },
    ];

    return defLayout.map(p => {
        return {
            id: `def-${p.label}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            label: p.label,
            role: p.role as PlayerRole,
            side: 'defense',
            position: { fieldX: p.x, fieldY: p.yOffset },
            onLine: false,
            isEligible: false
        } as Player;
    });
}

export function alignPlayersForFormation(formation: FormationShell): Player[] {
  const rawPlayers = Object.entries(formation.alignmentRules).map(([label, rule]) => {
    // Determine tactical X based on side and offset in YARDS
    const fieldX = rule.side === 'left' ? -rule.offsetYards : rule.side === 'right' ? rule.offsetYards : 0;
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

  const sanitized = sanitizeCoordinates(rawPlayers, CANVAS.WIDTH, CANVAS.HEIGHT);
  return legalizeFormation(sanitized);
}

export function createPlayFromFormation(
  formationId: string,
  fieldWidth: number,
  fieldHeight: number,
  name = "New Play",
  startYardLine = 25
): Play {
  const formation = getFormationById(formationId) || formationCatalog[0];
  const offense = alignPlayersForFormation(formation);
  const defense = generateStandardDefense();

  return {
    id: `play-${formationId}-${Date.now()}`,
    name: name === "New Play" ? formation.name : name,
    formationId: formation.id,
    players: [...offense, ...defense],
    routes: [],
    hashPosition: 'middle',
    yardLine: startYardLine,
    semanticDirty: true,
    offensiveFamilies: [],
    coreConcepts: [],
    tags: [],
    version: 1
  };
}