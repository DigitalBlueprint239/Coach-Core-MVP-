import { Play, PlayerId, Position, Route, RoutePoint } from "../types";
import { Route as EngineRoute } from "../engine/offense/schema";
import { loadOffensiveEngineData } from "../engine/offense/engine";
import { checkVerticalSpacing, PositionedRoutePoint } from "../engine/offense/spacingEngine";

const PIXELS_PER_YARD = 1000 / 53.33; // ~18.75 px/yd

export function addRouteToPlay(play: Play, route: Route): Play {
  // Logic: For this MVP, a player can only have one active route.
  // Remove existing route for this player before adding the new one.
  const otherRoutes = play.routes.filter(r => r.playerId !== route.playerId);
  return {
    ...play,
    routes: [...otherRoutes, route],
  };
}

export function updateRouteInPlay(play: Play, route: Route): Play {
  return {
    ...play,
    routes: play.routes.map((r) => (r.id === route.id ? route : r)),
  };
}

export function removeRoutesForPlayer(play: Play, playerId: PlayerId): Play {
  return {
    ...play,
    routes: play.routes.filter(r => r.playerId !== playerId)
  };
}

export function movePlayerInPlay(
  play: Play,
  playerId: PlayerId,
  newPosition: Position
): Play {
  const oldPlayer = play.players.find(p => p.id === playerId);
  if (!oldPlayer) return play;

  // Calculate movement delta
  const deltaX = newPosition.x - oldPlayer.position.x;
  const deltaY = newPosition.y - oldPlayer.position.y;

  // Update Player Position
  const updatedPlayers = play.players.map((p) =>
    p.id === playerId ? { ...p, position: newPosition } : p
  );

  // Smart feature: Move the attached route along with the player
  const updatedRoutes = play.routes.map((r) => {
    if (r.playerId === playerId) {
      return {
        ...r,
        points: r.points.map((pt) => ({
          ...pt,
          position: {
            x: pt.position.x + deltaX,
            y: pt.position.y + deltaY
          }
        }))
      };
    }
    return r;
  });

  return {
    ...play,
    players: updatedPlayers,
    routes: updatedRoutes,
  };
}

/**
 * Generates a concrete Route object (with points) from an Engine Route definition.
 * Adapts geometry based on player side (Left/Right) for Inside/Outside breaks.
 */
export function createRouteFromTemplate(
  play: Play,
  playerId: string,
  template: EngineRoute
): Route | null {
  const player = play.players.find(p => p.id === playerId);
  if (!player) return null;

  const startX = player.position.x;
  const startY = player.position.y;
  
  // Determine Field Center (assume 1000px width)
  const FIELD_CENTER_X = 500;
  const isPlayerLeft = startX < FIELD_CENTER_X;
  
  // Directions
  // "Up field" is negative Y in standard canvas coordinates (0 is top)
  const UP = -1; 
  
  // Determine X direction for "Inside" vs "Outside"
  // If player is Left, Inside is Right (+), Outside is Left (-)
  // If player is Right, Inside is Left (-), Outside is Right (+)
  let xDir = 0;
  if (template.break_direction === 'inside') {
    xDir = isPlayerLeft ? 1 : -1;
  } else if (template.break_direction === 'outside') {
    xDir = isPlayerLeft ? -1 : 1;
  }

  const points: RoutePoint[] = [];

  // Point 0: Start
  points.push({ id: 'p0', position: { x: startX, y: startY } });

  // --- Special Case: Bubble / Screen (Negative depth, immediate break) ---
  if (template.depth_yards < 0) {
    const bubbleDepth = 2 * PIXELS_PER_YARD;
    const bubbleWidth = 5 * PIXELS_PER_YARD;
    
    // Arc out and back
    // Outside direction is always away from center
    const bubbleXDir = isPlayerLeft ? -1 : 1; 
    
    points.push({ id: 'p1', position: { x: startX + (bubbleWidth * 0.5 * bubbleXDir), y: startY + (bubbleDepth * 0.5) } });
    points.push({ id: 'p2', position: { x: startX + (bubbleWidth * bubbleXDir), y: startY + bubbleDepth } });
    
    return {
        id: `route-${playerId}-${Date.now()}`,
        playerId: playerId,
        points: points,
        label: template.route_name
    };
  }

  // --- Special Case: Wheel (Out then Up) ---
  if (template.route_name.toLowerCase().includes('wheel')) {
     const outDepth = 4 * PIXELS_PER_YARD;
     const outWidth = 6 * PIXELS_PER_YARD;
     const verticalDepth = template.depth_yards * PIXELS_PER_YARD; // Final depth

     // Wheel is technically an "outside" break initially
     const wheelXDir = isPlayerLeft ? -1 : 1;

     // P1: Shallow Out (Diagonal)
     points.push({ id: 'p1', position: { x: startX + (outWidth * wheelXDir * 0.5), y: startY + (outDepth * UP) } }); 
     
     // P2: Turn Up Point
     const turnX = startX + (outWidth * wheelXDir);
     const turnY = startY + (outDepth * UP);
     points.push({ id: 'p2', position: { x: turnX, y: turnY } });
     
     // P3: Go Deep
     points.push({ id: 'p3', position: { x: turnX, y: startY + (verticalDepth * UP) } });

     return {
        id: `route-${playerId}-${Date.now()}`,
        playerId: playerId,
        points: points,
        label: template.route_name
    };
  }

  // --- Standard Route Stem Logic ---
  
  // Point 1: Stem / Break Point
  const depthPx = template.depth_yards * PIXELS_PER_YARD;
  const breakY = startY + (depthPx * UP);
  points.push({ id: 'p1', position: { x: startX, y: breakY } });

  // Point 2: Finish
  const name = template.route_name.toLowerCase();

  // 9 Go / Seam
  if (template.break_direction === 'vertical') {
    // Just extend deep
    points.push({ id: 'p2', position: { x: startX, y: breakY + (15 * PIXELS_PER_YARD * UP) } });
  } 
  // 0 Hitch
  else if (template.break_direction === 'stop') {
    // Come back 1 yard
    points.push({ id: 'p2', position: { x: startX, y: breakY + (1 * PIXELS_PER_YARD * 1) } }); 
  }
  // Breaking Routes
  else {
    const breakLengthPx = 5 * PIXELS_PER_YARD; // 5 yard break default
    let finishX = startX + (breakLengthPx * xDir);
    let finishY = breakY;

    // 45 Degree Deep Breaks (Post, Corner)
    if (name.includes('post') || name.includes('corner')) {
       finishY = breakY + (breakLengthPx * UP); // 45 degree deep
       finishX = startX + (breakLengthPx * 0.7 * xDir); // Adjust X slightly to look like 45deg
    } 
    // Diagonal Shallow Breaks (Slant) - Flatter than Post
    else if (name.includes('slant')) {
       // Slant break width = 5 yds. Depth change = 2.5 yds.
       finishY = breakY + (2.5 * PIXELS_PER_YARD * UP); 
    } 
    // Comeback / Curl - 45 degree back to LOS
    else if (name.includes('comeback') || name.includes('curl')) {
       finishY = breakY + (2 * PIXELS_PER_YARD * 1); // Down screen (back to QB)
       finishX = startX + (2 * PIXELS_PER_YARD * xDir); // Diagonal return
    } 
    // 90 Degree Cuts (Flat, Out, Dig, In)
    else if (
        name.includes('flat') || 
        name.includes('out') ||
        name.includes('dig') ||
        name.includes('in')
    ) {
        // 90 degree cut (finishY stays at breakY)
        finishY = breakY;
        // Digs and Outs might run longer than flats
        const runLength = (name.includes('flat')) ? 5 : 8;
        finishX = startX + (runLength * PIXELS_PER_YARD * xDir);
    }

    points.push({ id: 'p2', position: { x: finishX, y: finishY } });
  }

  return {
    id: `route-${playerId}-${Date.now()}`,
    playerId: playerId,
    points: points,
    label: template.route_name
  };
}

/**
 * DEBUG UTILITY
 * Call `debugRouteSystem()` in devtools console to verify the engine is healthy.
 */
export function debugRouteSystem() {
  const engineData = loadOffensiveEngineData();
  const allRoutes = engineData.routes;
  
  const routeKeys = allRoutes
    .sort((a, b) => a.route_number - b.route_number)
    .map(r => `[${r.route_number}] ${r.route_name}`);

  const required = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const hasAllCoreRoutes = required.every(num => 
    allRoutes.some(r => r.route_number === num)
  );

  let samplePlayCheck = "Not Run";
  try {
    // Mock play with two players close to each other to test spacing
    const p1Id = 'mock-wr-1';
    const p2Id = 'mock-wr-2';

    // Position them 4 yards apart horizontally
    // x=100 and x=100 + (4 * PIXELS_PER_YARD)
    type MockPlay = { players: Pick<Play['players'][number], 'id' | 'position'>[]; routes: Route[] };
    const mockPlay: MockPlay = {
      players: [
        { id: p1Id, position: { x: 100, y: 300 } },
        { id: p2Id, position: { x: 100 + (4 * PIXELS_PER_YARD), y: 300 } }
      ],
      routes: []
    };
    
    const slantTemplate = allRoutes.find(r => r.route_number === 2); // Slant
    const goTemplate = allRoutes.find(r => r.route_number === 9);    // Go
    
    if (!slantTemplate || !goTemplate) {
      samplePlayCheck = "Error: Missing templates for Slant (2) or Go (9)";
    } else {
      const route1 = createRouteFromTemplate(mockPlay, p1Id, slantTemplate);
      const route2 = createRouteFromTemplate(mockPlay, p2Id, goTemplate);
      
      if (route1 && route2) {
         // Convert to spacing points for engine
         const routePoints: PositionedRoutePoint[] = [route1, route2].map(r => {
           const lastPoint = r.points[r.points.length - 1];
           return {
             routeId: r.id,
             // Convert pixels back to yards for the engine
             x: lastPoint.position.x / PIXELS_PER_YARD,
             y: lastPoint.position.y / PIXELS_PER_YARD
           };
        });

        const warnings = checkVerticalSpacing(routePoints, engineData.spacingRules);
        
        if (warnings.length === 0) {
            samplePlayCheck = "OK: Slant(2) + Go(9) created. No spacing errors detected.";
        } else {
            samplePlayCheck = `WARN: ${warnings.length} spacing violations found. First: ${warnings[0].message}`;
        }
      } else {
        samplePlayCheck = "Error: Failed to generate routes from templates";
      }
    }
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    samplePlayCheck = `Exception: ${message}`;
  }

  return {
    routeKeys,
    hasAllCoreRoutes,
    samplePlayCheck
  };
}

// Attach to window for easy access in Console
if (typeof window !== 'undefined') {
  (window as any).debugRouteSystem = debugRouteSystem;
}
