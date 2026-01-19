
import React, { useEffect, useRef, useState, useMemo } from "react";
import { Stage, Layer, Rect, Line, Text } from "react-konva";
import { usePlaybookData } from "../contexts/PlaybookDataContext";
import { usePlaybookView } from "../contexts/PlaybookViewContext";
import { PlayerLayer } from "../players/PlayerLayer";
import { RouteLayer } from "../routes/RouteLayer";
import { Route } from "../types";
import { useRouteInteraction } from "../routes/hooks/useRouteInteraction";

const FIELD_WIDTH_YARDS = 53.33;
const VIEWABLE_DEPTH_YARDS = 32;
const FIELD_GREEN_DARK = "#1A2518"; // Darker, professional grass
const FIELD_GREEN_LIGHT = "#1E2A1C";
const LINE_COLOR = "rgba(255,255,255,0.15)"; // Subtler lines
const NUMBER_COLOR = "rgba(255,255,255,0.08)";
const LOS_COLOR = "#22D3EE"; // Cyan LOS for brand consistency

export const FieldCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 1000, height: 600 });
  
  const { activePlay, dispatch } = usePlaybookData();
  const { interactionMode } = usePlaybookView();

  const pixelsPerYard = size.width / FIELD_WIDTH_YARDS;
  const centerYardLine = activePlay?.yardLine || 25;
  const startYardLine = Math.max(0, centerYardLine - (VIEWABLE_DEPTH_YARDS * 0.4));

  const handleRouteComplete = (route: Route) => {
    if (!activePlay) return;
    dispatch({ type: "ADD_ROUTE", payload: { playId: activePlay.id, route } });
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

  const fieldMarkings = useMemo(() => {
    const lines = [];
    const numbers = [];
    const hashMarks = [];
    const HASH_OFFSET_YARDS = 17.78; 
    
    const renderStartYard = Math.floor(startYardLine / 5) * 5; 
    const yardsToRender = (size.height / pixelsPerYard) + 10;

    for (let y = renderStartYard; y <= renderStartYard + yardsToRender; y += 1) {
      const pixelY = (y - startYardLine) * pixelsPerYard;
      if (y % 5 === 0) {
        lines.push({ y: pixelY, label: y.toString() });
        if (y % 10 === 0 && y !== 0 && y !== 100) {
           const numY = y > 50 ? 100 - y : y;
           numbers.push({ x: (FIELD_WIDTH_YARDS - 6) * pixelsPerYard, y: pixelY, text: numY.toString(), rotation: 90 });
           numbers.push({ x: 6 * pixelsPerYard, y: pixelY, text: numY.toString(), rotation: -90 });
        }
      } 
      const leftHashX = HASH_OFFSET_YARDS * pixelsPerYard;
      const rightHashX = (FIELD_WIDTH_YARDS - HASH_OFFSET_YARDS) * pixelsPerYard;
      hashMarks.push({ x: leftHashX, y: pixelY });
      hashMarks.push({ x: rightHashX, y: pixelY });
    }
    return { lines, numbers, hashMarks };
  }, [pixelsPerYard, startYardLine, size.height]);

  if (!activePlay) {
    return <div className="w-full h-full bg-[#0F1419]" />;
  }

  const losY = ((activePlay.yardLine || 25) - startYardLine) * pixelsPerYard;
  const scaleRatio = size.width / 1000;

  const handlePlayerMove = (playerId: string, x: number, y: number) => {
    dispatch({
      type: "MOVE_PLAYER",
      payload: { playId: activePlay.id, playerId, position: { x, y } },
    });
  };

  return (
    <div ref={containerRef} className="w-full h-full bg-[#0F1419] relative overflow-hidden select-none">
      <Stage width={size.width} height={size.height}>
        <Layer>
          <Rect
            x={0}
            y={0}
            width={size.width}
            height={size.height}
            fillLinearGradientStartPoint={{ x: 0, y: 0 }}
            fillLinearGradientEndPoint={{ x: 0, y: size.height }}
            fillLinearGradientColorStops={[0, FIELD_GREEN_DARK, 0.5, FIELD_GREEN_LIGHT, 1, FIELD_GREEN_DARK]}
          />
          {fieldMarkings.lines.map((l, i) => (
             <Line key={`l-${i}`} points={[0, l.y, size.width, l.y]} stroke={LINE_COLOR} strokeWidth={1} />
          ))}
          {fieldMarkings.hashMarks.map((h, i) => (
             <Line key={`h-${i}`} points={[h.x - 3, h.y, h.x + 3, h.y]} stroke={LINE_COLOR} strokeWidth={1} />
          ))}
          {fieldMarkings.numbers.map((n, i) => (
             <Text 
               key={`n-${i}`} 
               x={n.x} 
               y={n.y} 
               text={n.text} 
               fill={NUMBER_COLOR} 
               fontSize={32 * (size.width/1200)}
               fontFamily="Impact, sans-serif"
               rotation={n.rotation}
               align="center"
               verticalAlign="middle"
               offsetX={10}
               offsetY={15}
             />
          ))}
           <Line
            points={[0, losY, size.width, losY]}
            stroke={LOS_COLOR}
            strokeWidth={2}
            dash={[12, 6]}
            opacity={0.6}
          />
        </Layer>

        <Layer scaleX={scaleRatio} scaleY={scaleRatio}>
          <RouteLayer
            routes={activePlay.routes}
            activeRoutePoints={points}
            fieldSize={{ width: 1000, height: 600 }}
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
