import React, { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { Stage, Layer, Rect, Line, Text } from "react-konva";
import { usePlaybookData } from "../contexts/PlaybookDataContext";
import { usePlaybookView } from "../contexts/PlaybookViewContext";
import { PlayerLayer } from "../players/PlayerLayer";
import { RouteLayer } from "../routes/RouteLayer";
import { Route, FieldPosition } from "../types";
import { useRouteInteraction } from "../routes/hooks/useRouteInteraction";
import { CoordinateConverter, CANVAS, FIELD } from "../utils/CoordinateConverter";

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

  const scaleRatio = size.width / CANVAS.WIDTH;
  const pixelsPerYard = size.width / FIELD.WIDTH_YARDS;
  
  const yardLine = activePlay?.yardLine || 25;

  const handleRouteComplete = (route: Route) => {
    if (!activePlay) return;
    dispatch({
      type: "ADD_ROUTE",
      payload: { playId: activePlay.id, route },
    });
  };

  const {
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

  const fieldMarkings = useMemo(() => {
    const lines = [];
    const numbers = [];
    const hashMarks = [];
    const HASH_OFFSET_YARDS = 17.78; 
    
    // Range relative to LOS for v8 logic
    for (let offset = -20; offset <= 20; offset++) {
      const currentYard = yardLine + offset;
      if (currentYard < 0 || currentYard > 100) continue;
      
      const screenPos = CoordinateConverter.fieldToScreen(0, offset);
      const y = screenPos.y;
      
      if (currentYard % 5 === 0) {
        lines.push({ y, label: currentYard.toString() });
        if (currentYard % 10 === 0 && currentYard !== 0 && currentYard !== 100) {
           const numDisplay = currentYard > 50 ? 100 - currentYard : currentYard;
           numbers.push({ x: 4 * CoordinateConverter.PIXELS_PER_YARD_X, y, text: numDisplay.toString(), rotation: -90 });
           numbers.push({ x: CANVAS.WIDTH - 4 * CoordinateConverter.PIXELS_PER_YARD_X, y, text: numDisplay.toString(), rotation: 90 });
        }
      } 
      
      const halfWidth = FIELD.WIDTH_YARDS / 2;
      const leftHashX = (halfWidth - HASH_OFFSET_YARDS) * -CoordinateConverter.PIXELS_PER_YARD_X + CoordinateConverter.CENTER_X;
      const rightHashX = (halfWidth - HASH_OFFSET_YARDS) * CoordinateConverter.PIXELS_PER_YARD_X + CoordinateConverter.CENTER_X;
      
      hashMarks.push({ x: leftHashX, y });
      hashMarks.push({ x: rightHashX, y });
    }
    return { lines, numbers, hashMarks };
  }, [yardLine]);

  const handlePlayerMove = useCallback((playerId: string, position: FieldPosition) => {
    if (!activePlay) return;
    dispatch({
      type: "MOVE_PLAYER",
      payload: { playId: activePlay.id, playerId, position },
    });
  }, [activePlay, dispatch]);

  if (!activePlay) {
    return <div ref={containerRef} className="w-full h-full flex items-center justify-center text-white/50">Loading Field...</div>;
  }

  return (
    <div ref={containerRef} className="w-full h-full bg-[#1e3a10] relative overflow-hidden select-none">
      <Stage width={size.width} height={size.height}>
        <Layer scaleX={scaleRatio} scaleY={scaleRatio}>
          <Rect
            x={0} y={0} width={CANVAS.WIDTH} height={CANVAS.HEIGHT}
            fillLinearGradientStartPoint={{ x: 0, y: 0 }}
            fillLinearGradientEndPoint={{ x: CANVAS.WIDTH, y: 0 }}
            fillLinearGradientColorStops={[0, FIELD_GREEN_DARK, 0.5, FIELD_GREEN_LIGHT, 1, FIELD_GREEN_DARK]}
          />
          {fieldMarkings.lines.map((l, i) => (
             <Line key={`l-${i}`} points={[0, l.y, CANVAS.WIDTH, l.y]} stroke={LINE_COLOR} strokeWidth={1} opacity={0.5} />
          ))}
          {fieldMarkings.hashMarks.map((h, i) => (
             <Line key={`h-${i}`} points={[h.x - 5, h.y, h.x + 5, h.y]} stroke={LINE_COLOR} strokeWidth={1} />
          ))}
          {fieldMarkings.numbers.map((n, i) => (
             <Text 
               key={`n-${i}`} x={n.x} y={n.y} text={n.text} fill={NUMBER_COLOR} 
               fontSize={32} fontFamily="Impact, sans-serif"
               rotation={n.rotation} align="center" verticalAlign="middle" offsetX={10} offsetY={15}
             />
          ))}

          <Line
            points={[0, CoordinateConverter.LOS_SCREEN_Y, CANVAS.WIDTH, CoordinateConverter.LOS_SCREEN_Y]}
            stroke={LOS_COLOR}
            strokeWidth={2}
            dash={[10, 5]}
            opacity={0.9}
          />

          <RouteLayer
            routes={activePlay.routes}
            activeRoutePoints={points}
            fieldSize={{ width: CANVAS.WIDTH, height: CANVAS.HEIGHT }}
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