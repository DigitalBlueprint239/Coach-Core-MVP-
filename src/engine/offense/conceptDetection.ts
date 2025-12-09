
import { Concept, Route } from './schema';

// Minimal interface needed for detection
export interface PlayRouteInstance {
  playerId: string;
  routeName: string; 
  // In a real app, this would come from analyzing the drawn vector geometry
  // For v1, we will rely on route naming conventions (e.g. "Slant", "Corner")
}

export function detectConcept(
  playRoutes: PlayRouteInstance[],
  knownConcepts: Concept[],
): Concept | null {
  if (!playRoutes || playRoutes.length === 0) return null;

  const routeNames = playRoutes.map((r) => r.routeName.toLowerCase());

  // 1. Check for MESH
  // Heuristic: At least 2 "shallow" or "mesh" routes + at least 3 total routes
  const shallowCount = routeNames.filter((n) => n.includes('shallow') || n.includes('mesh')).length;
  if (shallowCount >= 2 && playRoutes.length >= 3) {
    const mesh = knownConcepts.find((c) => c.concept_id === 'mesh_core');
    if (mesh) return mesh;
  }

  // 2. Check for SMASH
  // Heuristic: A hitch/stop and a corner route on the same side (simplified for v1 global check)
  const hasHitch = routeNames.some(n => n.includes('hitch') || n.includes('curl'));
  const hasCorner = routeNames.some(n => n.includes('corner'));
  if (hasHitch && hasCorner) {
    const smash = knownConcepts.find((c) => c.concept_id === 'smash_core');
    if (smash) return smash;
  }

  // 3. Check for FOUR VERTS
  // Heuristic: 4 or more 'go', 'seam', 'vert' routes
  const vertCount = routeNames.filter(n => n.includes('go') || n.includes('vert') || n.includes('seam')).length;
  if (vertCount >= 4) {
    const fourVerts = knownConcepts.find((c) => c.concept_id === 'four_verts');
    if (fourVerts) return fourVerts;
  }

  return null;
}
