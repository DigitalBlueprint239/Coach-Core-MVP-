import { FormationDefinition, baseFormations } from '../types/formations';
import { Player, Play } from '../types';

export function getFormationById(id: string): FormationDefinition | undefined {
  return baseFormations.find((f) => f.id === id);
}

export function alignPlayersForFormation(
  formation: FormationDefinition,
  fieldWidth: number,
  fieldHeight: number
): Player[] {
  return formation.basePositions.map((spot, index) => ({
    id: `${formation.id}-${spot.playerLabel}-${index}`,
    label: spot.playerLabel,
    side: 'offense',
    position: {
      x: spot.x * fieldWidth,
      y: spot.y * fieldHeight,
    },
  }));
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

  const players = alignPlayersForFormation(formation, fieldWidth, fieldHeight);

  return {
    id: `play-${formationId}-${Date.now()}`,
    name,
    formationId,
    players,
    routes: [],
  };
}