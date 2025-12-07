import React, { useEffect, useRef, useState } from "react";
import { Stage, Layer, Rect, Line } from "react-konva";
import { usePlaybookData } from "../contexts/PlaybookDataContext";
import { usePlaybookView } from "../contexts/PlaybookViewContext";
import { PlayerLayer } from "../players/PlayerLayer";
import { RouteLayer } from "../routes/RouteLayer";
import { Route } from "../types";
import { useRouteInteraction } from "../routes/hooks/useRouteInteraction";

// Color constants matching the CSS variables for use in Konva
const FIELD_GREEN_DARK = "#2D5016";
const FIELD_GREEN_LIGHT = "#3A6320";
const LINE_COLOR = "rgba(255,255,255,0.3)";

export const FieldCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 1000, height: 600 });
  
  const { activePlay, dispatch } = usePlaybookData();
  const { interactionMode } = usePlaybookView();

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

  if (!activePlay) {
    return <div ref={containerRef} className="w-full h-full flex items-center justify-center text-[var(--cc-text-secondary)]">No active play</div>;
  }

  const handlePlayerMove = (playerId: string, x: number, y: number) => {
    dispatch({
      type: "MOVE_PLAYER",
      payload: {
        playId: activePlay.id,
        playerId,
        position: { x, y },
      },
    });
  };

  // Generate 5-yard lines (approx 21 lines for a standard field view)
  const yardLines = Array.from({ length: 21 }).map((_, i) => ({
    x: (size.width / 20) * i,
    isMajor: i % 2 === 0 // 10-yard lines are major (logic simplified)
  }));

  return (
    <div ref={containerRef} className="w-full h-full bg-[#1e3a10]">
      <Stage width={size.width} height={size.height}>
        <Layer>
          {/* Field Background with Gradient */}
          <Rect
            x={0}
            y={0}
            width={size.width}
            height={size.height}
            fillLinearGradientStartPoint={{ x: 0, y: 0 }}
            fillLinearGradientEndPoint={{ x: 0, y: size.height }}
            fillLinearGradientColorStops={[0, FIELD_GREEN_DARK, 1, FIELD_GREEN_LIGHT]}
          />
          
          {/* Yard Lines */}
          {yardLines.map((line, i) => (
            <Line
              key={i}
              points={[line.x, 0, line.x, size.height]}
              stroke={LINE_COLOR}
              strokeWidth={line.isMajor ? 2 : 1}
              opacity={line.isMajor ? 0.5 : 0.3}
            />
          ))}

          {/* Hash Marks (Simplified rows) */}
          {[size.height * 0.35, size.height * 0.65].map((yPos, i) => (
             yardLines.map((line, j) => (
               <Line 
                 key={`hash-${i}-${j}`}
                 points={[line.x - 5, yPos, line.x + 5, yPos]}
                 stroke={LINE_COLOR}
                 strokeWidth={1}
               />
             ))
          ))}

          <RouteLayer
            routes={activePlay.routes}
            fieldSize={size}
            activeRoutePoints={points}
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