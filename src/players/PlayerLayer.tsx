import React from "react";
import { Group, Circle, Text } from "react-konva";
import { Player } from "../types";
import { usePlaybookView } from "../contexts/PlaybookViewContext";

// Constants from design system
// Note: We use the hex codes here because Konva doesn't natively parse CSS variables easily
// without helper functions, so we hardcode the matches to the CSS variables.
const COLOR_OFFENSE = "#22D3EE"; // --cc-brand-primary
const COLOR_DEFENSE = "#F97316"; // --cc-defense
const COLOR_TEXT_OFFENSE = "#020617"; // --cc-surface-1 (Dark text on bright aqua)
const COLOR_TEXT_DEFENSE = "#FFFFFF";

type PlayerLayerProps = {
  players: Player[];
  onPlayerMove: (playerId: string, x: number, y: number) => void;
  onStartRouteForPlayer: (playerId: string, x: number, y: number) => void;
};

export const PlayerLayer: React.FC<PlayerLayerProps> = React.memo(
  ({ players, onPlayerMove, onStartRouteForPlayer }) => {
    const { interactionMode, selectedPlayerId, setSelectedPlayerId, showDefensePlayers } = usePlaybookView();

    return (
      <>
        {players.map((player) => {
          const isSelected = selectedPlayerId === player.id;
          const isOffense = player.side === 'offense';
          
          // Visibility check
          if (!isOffense && !showDefensePlayers) return null;

          const baseColor = isOffense ? COLOR_OFFENSE : COLOR_DEFENSE;
          const textColor = isOffense ? COLOR_TEXT_OFFENSE : COLOR_TEXT_DEFENSE;
          
          // Hover/Selection visual state
          const radius = isSelected ? 16 : 14;

          return (
            <Group
              key={player.id}
              x={player.position.x}
              y={player.position.y}
              draggable={interactionMode === 'select'} 
              onClick={(e) => {
                const stage = e.target.getStage();
                const pos = stage?.getPointerPosition();
                
                if (interactionMode === 'drawRoute' && pos) {
                  onStartRouteForPlayer(player.id, player.position.x, player.position.y);
                  setSelectedPlayerId(player.id);
                  e.cancelBubble = true; 
                } else {
                  setSelectedPlayerId(player.id);
                  e.cancelBubble = true;
                }
              }}
              onDragEnd={(e) => {
                onPlayerMove(player.id, e.target.x(), e.target.y());
              }}
              onMouseEnter={(e) => {
                const container = e.target.getStage()?.container();
                if (container) container.style.cursor = interactionMode === 'select' ? 'grab' : 'crosshair';
                
                // Animate scale up for hover emphasis
                e.target.to({ scaleX: 1.15, scaleY: 1.15, duration: 0.15 });
              }}
              onMouseLeave={(e) => {
                const container = e.target.getStage()?.container();
                if (container) container.style.cursor = 'default';
                
                // Animate scale down
                e.target.to({ scaleX: 1, scaleY: 1, duration: 0.15 });
              }}
            >
              {/* Selection Halo */}
              {isSelected && (
                 <Circle radius={20} stroke={baseColor} strokeWidth={2} opacity={0.5} />
              )}
              
              {/* Main Body */}
              <Circle 
                radius={radius} 
                fill={baseColor} 
                stroke={isOffense ? "#1E293B" : "#FFFFFF"} // Subtle border
                strokeWidth={2} 
                shadowColor="black"
                shadowBlur={5}
                shadowOpacity={0.4}
                shadowOffset={{ x: 0, y: 3 }}
              />
              
              {/* Label */}
              <Text
                text={player.label}
                fontSize={13}
                fontStyle="bold"
                fontFamily="system-ui, sans-serif"
                fill={textColor}
                align="center"
                verticalAlign="middle"
                offsetX={player.label.length > 1 ? 8 : 4.5} 
                offsetY={6}
                listening={false} 
              />
            </Group>
          );
        })}
      </>
    );
  }
);