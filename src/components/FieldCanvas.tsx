import React, { useEffect, useRef, useState, useMemo } from "react";
import { Stage, Layer, Rect, Line, Text, Group } from "react-konva";
import { usePlaybookData } from "../contexts/PlaybookDataContext";
import { usePlaybookView } from "../contexts/PlaybookViewContext";
import { PlayerLayer } from "../players/PlayerLayer";
import { RouteLayer } from "../routes/RouteLayer";
import { Route } from "../types";
import { useRouteInteraction } from "../routes/hooks/useRouteInteraction";

// Configuration for HS Field
const FIELD_WIDTH_YARDS = 53.33;
const VIEWABLE_DEPTH_YARDS = 30; // How many yards deep we show in the view
const YARD_LINES_INTERVAL = 5;

// Color constants
const FIELD_GREEN_DARK = "#2D5016";
const FIELD_GREEN_LIGHT = "#3A6320";
const LINE_COLOR = "rgba(255,255,255,0.4)";
const NUMBER_COLOR = "rgba(255,255,255,0.3)";
const LOS_COLOR = "#F9FAFB"; 

export const FieldCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 1000, height: 600 });
  
  const { activePlay, dispatch } = usePlaybookData();
  const { interactionMode } = usePlaybookView();

  // Metrics derived from size
  const pixelsPerYard = size.width / FIELD_WIDTH_YARDS;
  // Determine start yard line based on play (centering the play's yard line)
  const centerYardLine = activePlay?.yardLine || 25;
  // Calculate the top boundary yard line to render (e.g., if center is 25, show 10 to 40)
  const startYardLine = Math.max(0, centerYardLine - (VIEWABLE_DEPTH_YARDS * 0.4)); // Bias slightly up

  const handleRouteComplete = (route: Route) => {
    if (!activePlay) return;
    dispatch({
      type: "ADD_ROUTE",
      payload: { playId: activePlay.id, route },
    });
  };

  const {
    activePlayerId,
    points,
    startRouteForPlayer,
    addPoint,
    completeRoute
  } = useRouteInteraction({
    interactionMode,
    onRouteComplete: handleRouteComplete
  });

  useEffect(() => {
    function handleResize() {
      if (!containerRef.current) return;
      const bounding = containerRef.current.getBoundingClientRect();
      setSize({
        width: bounding.width,
        height: bounding.height,
      });
    }
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Compute Lines and Numbers
  const fieldMarkings = useMemo(() => {
    const lines = [];
    const numbers = [];
    const hashMarks = [];

    // Calculate HS Hash offsets from sideline (in yards)
    // HS Hashes are 53'4" (17.78 yds) from sidelines
    const HASH_OFFSET_YARDS = 17.78; 
    
    // We render extra lines above/below to handle scroll/offset simulation
    const renderStartYard = Math.floor(startYardLine / 5) * 5; 
    const yardsToRender = (size.height / pixelsPerYard) + 10;

    for (let y = renderStartYard; y <= renderStartYard + yardsToRender; y += 1) {
      const pixelY = (y - startYardLine) * pixelsPerYard;
      
      // Major lines every 5 yards
      if (y % 5 === 0) {
        lines.push({ y: pixelY, label: y.toString() });
        
        // Yard Numbers every 10 yards
        if (y % 10 === 0 && y !== 0 && y !== 100) {
           const numY = y > 50 ? 100 - y : y; // Football field logic: 10, 20... 50 ... 40, 30
           // Top numbers
           numbers.push({ x: (FIELD_WIDTH_YARDS - 4) * pixelsPerYard, y: pixelY, text: numY.toString(), rotation: 90 });
           // Bottom numbers
           numbers.push({ x: 4 * pixelsPerYard, y: pixelY, text: numY.toString(), rotation: -90 });
        }
      } 
      
      // Hash Marks every 1 yard
      const hashWidth = 1 * pixelsPerYard; // 1 yard wide-ish visual
      const leftHashX = HASH_OFFSET_YARDS * pixelsPerYard;
      const rightHashX = (FIELD_WIDTH_YARDS - HASH_OFFSET_YARDS) * pixelsPerYard;
      
      hashMarks.push({ x: leftHashX, y: pixelY });
      hashMarks.push({ x: rightHashX, y: pixelY });
    }

    return { lines, numbers, hashMarks };
  }, [pixelsPerYard, startYardLine, size.height]);

  if (!activePlay) {
    return <div ref={containerRef} className="w-full h-full flex items-center justify-center text-white/50">Loading Field...</div>;
  }

  // LOS Y position relative to our view window
  const losY = ((activePlay.yardLine || 25) - startYardLine) * pixelsPerYard;

  // Player position mapper: The service returns 0-1 relative coords? Or pixel coords?
  // The service currently returns pixel coords based on 1000x600.
  // We need to ensure consistency. 
  // For MVP Step 5: "11 players auto-placed using simple formation logic".
  // The PlaybookDataContext initializes with 1000x600.
  // Ideally, we should normalize player positions to "Yards" logic, but for this specific step 
  // where we just need to render "Base 2x2", I will rely on the existing pixel data but 
  // maybe scale it if the responsive window is vastly different.
  // Actually, Konva can scale the Layer.
  // Let's keep 1:1 for now to prevent breaking existing formation logic in this step.
  // But wait, the lines are drawn dynamically based on size, players are static pixels?
  // That will look broken on resize.
  // Correct approach: Transform player coordinates (pixels) to Field Coordinates (Yards), then render.
  // Since `activePlay.players` have stored `.position` in pixels (based on 1000x600 init),
  // we will map them on the fly for the `PlayerLayer`.
  // To avoid huge refactor of `PlayerLayer`, we will pass a scaled set of players or use a scale transform on the layer.
  // Simple hack for MVP: Scale Layer based on currentWidth / 1000.
  const scaleRatio = size.width / 1000;

  const handlePlayerMove = (playerId: string, x: number, y: number) => {
    // When moving, we get current stage pixels. Need to save as "base" pixels (1000w).
    dispatch({
      type: "MOVE_PLAYER",
      payload: {
        playId: activePlay.id,
        playerId,
        position: { x: x / scaleRatio, y: y / scaleRatio },
      },
    });
  };

  return (
    <div ref={containerRef} className="w-full h-full bg-[#1e3a10] relative overflow-hidden">
      <Stage width={size.width} height={size.height}>
        {/* Field Layer - drawn dynamically based on real size */}
        <Layer>
          <Rect
            x={0}
            y={0}
            width={size.width}
            height={size.height}
            fillLinearGradientStartPoint={{ x: 0, y: 0 }}
            fillLinearGradientEndPoint={{ x: size.width, y: 0 }} // Horizontal gradient (Sideline to Sideline)
            fillLinearGradientColorStops={[0, FIELD_GREEN_DARK, 0.5, FIELD_GREEN_LIGHT, 1, FIELD_GREEN_DARK]}
          />

          {/* Lines */}
          {fieldMarkings.lines.map((l, i) => (
             <Line key={`l-${i}`} points={[0, l.y, size.width, l.y]} stroke={LINE_COLOR} strokeWidth={2} opacity={0.5} />
          ))}

          {/* Hash Marks */}
          {fieldMarkings.hashMarks.map((h, i) => (
             <Line key={`h-${i}`} points={[h.x - 5, h.y, h.x + 5, h.y]} stroke={LINE_COLOR} strokeWidth={1} />
          ))}

          {/* Numbers */}
          {fieldMarkings.numbers.map((n, i) => (
             <Text 
               key={`n-${i}`} 
               x={n.x} 
               y={n.y} 
               text={n.text} 
               fill={NUMBER_COLOR} 
               fontSize={40 * (size.width/1000)} // Scale font
               fontFamily="Impact, sans-serif"
               rotation={n.rotation}
               align="center"
               verticalAlign="middle"
               offsetX={10}
               offsetY={15}
             />
          ))}

           {/* LOS */}
           <Line
            points={[0, losY, size.width, losY]}
            stroke={LOS_COLOR}
            strokeWidth={3}
            dash={[10, 5]}
            shadowColor="black"
            shadowBlur={4}
          />
        </Layer>

        {/* Object Layer - Scaled to match the 1000x600 coordinate system of the data */}
        <Layer scaleX={scaleRatio} scaleY={scaleRatio}>
          <RouteLayer
            routes={activePlay.routes}
            activeRoutePoints={points}
            fieldSize={{ width: 1000, height: 600 / scaleRatio * scaleRatio }} // Pass logical size
            onFieldClick={addPoint}
            onFieldDblClick={completeRoute}
          />
          
          <PlayerLayer
            players={activePlay.players}
            onPlayerMove={handlePlayerMove}
            onStartRouteForPlayer={startRouteForPlayer}
          />
        </Layer>
      </Stage>
    </div>
  );
};
