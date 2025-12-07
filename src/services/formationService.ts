import { FormationDefinition, baseFormations } from '../types/formations';
import { Player, Play } from '../types';

export const DEFAULT_LOS_RELATIVE_Y = 0.6; 

export function getFormationById(id: string): FormationDefinition | undefined {
  return baseFormations.find((f) => f.id === id);
}

export function alignPlayersForFormation(
  formation: FormationDefinition,
  fieldWidth: number,
  fieldHeight: number,
  lineOfScrimmageY: number
): Player[] {
  const los = lineOfScrimmageY;

  // Realistic 2x2 spread alignment (pixels based)
  // Assuming fieldWidth=1000, fieldHeight=600 passed in
  if (formation.id === '2x2-spread') {
    const leftNumbersX = fieldWidth * 0.15;
    const rightNumbersX = fieldWidth * 0.85;
    const leftSlotX = fieldWidth * 0.32;
    const rightSlotX = fieldWidth * 0.68;
    const qbX = fieldWidth * 0.5;

    const slotDepth = los + (fieldHeight * 0.05); 
    const qbDepth = los + (fieldHeight * 0.1);  
    const rbDepth = los + (fieldHeight * 0.16); 

    return [
      { id: `X-${Date.now()}`,  label: "X",  side: "offense", position: { x: leftNumbersX,  y: los } },
      { id: `H-${Date.now()}`,  label: "H",  side: "offense", position: { x: leftSlotX,     y: slotDepth } },
      { id: `Y-${Date.now()}`,  label: "Y",  side: "offense", position: { x: rightSlotX,    y: slotDepth } },
      { id: `Z-${Date.now()}`,  label: "Z",  side: "offense", position: { x: rightNumbersX, y: los } },
      { id: `QB-${Date.now()}`, label: "QB", side: "offense", position: { x: qbX,           y: qbDepth } },
      { id: `RB-${Date.now()}`, label: "RB", side: "offense", position: { x: qbX,           y: rbDepth } },
      // Center
      { id: `C-${Date.now()}`,  label: "C",  side: "offense", position: { x: qbX,           y: los } },
      // Guards/Tackles simplified
      { id: `LG-${Date.now()}`, label: "LG", side: "offense", position: { x: qbX - 40,      y: los } },
      { id: `RG-${Date.now()}`, label: "RG", side: "offense", position: { x: qbX + 40,      y: los } },
      { id: `LT-${Date.now()}`, label: "LT", side: "offense", position: { x: qbX - 80,      y: los } },
      { id: `RT-${Date.now()}`, label: "RT", side: "offense", position: { x: qbX + 80,      y: los } },
    ];
  }

  return [];
}

export function createPlayFromFormation(
  formationId: string,
  fieldWidth: number,
  fieldHeight: number,
  name = "New Play"
): Play {
  const formation = getFormationById(formationId);
  if (!formation) {
    throw new Error(`Formation ${formationId} not found`);
  }

  const lineOfScrimmageY = fieldHeight * DEFAULT_LOS_RELATIVE_Y;
  const players = alignPlayersForFormation(formation, fieldWidth, fieldHeight, lineOfScrimmageY);

  return {
    id: `play-${formationId}-${Date.now()}`,
    name,
    formationId,
    players,
    routes: [],
    lineOfScrimmageY,
    hashPosition: 'middle',
    yardLine: 25,
  };
}
