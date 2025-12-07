import { PlayerId, Position } from '../types';

export interface SuggestConceptInput {
  formationId: string;
  coverageType?: string;
}

export interface SuggestedRouteAssignment {
  playerId: PlayerId;
  conceptName: string;
  waypoints: Position[];
}

export interface SuggestConceptOutput {
  routes: SuggestedRouteAssignment[];
  reasoning: string;
}

export const suggestConcept = async (input: SuggestConceptInput): Promise<SuggestConceptOutput> => {
  // Mock delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Stub response
  return {
    reasoning: "Suggested based on standard 2x2 spread principles against Cover 2.",
    routes: [] // Empty for skeleton
  };
};