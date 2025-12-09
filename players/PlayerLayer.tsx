import React from "react";
import { Group, Circle, Text } from "react-konva";
import { Player } from "../types";
import { usePlaybookView } from "../contexts/PlaybookViewContext";

// Brand Constants
const COLOR_OFFENSE = "#22D3EE"; // --cc-brand-primary (Neon Aqua)
const COLOR_DEFENSE = "#F97316"; // --cc-defense (Orange)
const COLOR_TEXT_OFFENSE = "#020617"; 
const COLOR_TEXT_DEFENSE = "#FFFFFF";

type PlayerLayerProps = {
  players: Player[];
  onPlayerMove: (playerId: string, x: number, y: number) => void;
  onStartRouteForPlayer: (playerId: string, x: number, y: number) => void;
};

export const PlayerLayer: React.FC<PlayerLayerProps> = React.memo(
  ({ players, onPlayerMove, onStartRouteForPlayer }) => {
    const { interactionMode, selectedPlayerId, setSelectedPlayerId } = usePlaybookView();

    return (
      <>
        {players.map((player) => {
          const isSelected = selectedPlayerId === player.id;
          const isOffense = player.side === 'offense';
          const baseColor = isOffense ? COLOR_OFFENSE : COLOR_DEFENSE;
          const textColor = isOffense ? COLOR_TEXT_OFFENSE : COLOR_TEXT_DEFENSE;
          
          // Visual state properties
          const radius = isSelected ? 17 : 15;
          const isDraggable = interactionMode === 'select';

          return (
            <Group
              key={player.id}
              x={player.position.x}
              y={player.position.y}
              draggable={isDraggable} 
              onClick={(e) => {
                // Stop propagation so we don't trigger field clicks
                e.cancelBubble = true;

                if (interactionMode === 'drawRoute') {
                   // Start drawing a route from this player's center
                   onStartRouteForPlayer(player.id, player.position.x, player.position.y);
                   setSelectedPlayerId(player.id);
                } else {
                   // Just select the player
                   setSelectedPlayerId(player.id);
                }
              }}
              onDragStart={(e) => {
                // Visual feedback during drag
                e.target.to({ opacity: 0.8, scaleX: 1.1, scaleY: 1.1, duration: 0.1 });
                setSelectedPlayerId(player.id);
              }}
              onDragEnd={(e) => {
                // Snap back visual scale
                e.target.to({ opacity: 1, scaleX: 1, scaleY: 1, duration: 0.1 });
                // Report new position (local coordinate in the Scaled Layer)
                onPlayerMove(player.id, e.target.x(), e.target.y());
              }}
              onMouseEnter={(e) => {
                const container = e.target.getStage()?.container();
                if (container) {
                    if (interactionMode === 'select') container.style.cursor = 'grab';
                    if (interactionMode === 'drawRoute') container.style.cursor = 'crosshair';
                }
                // Hover highlight
                if (!e.target.isDragging()) {
                    e.target.to({ scaleX: 1.1, scaleY: 1.1, duration: 0.1 });
                }
              }}
              onMouseLeave={(e) => {
                const container = e.target.getStage()?.container();
                if (container) container.style.cursor = 'default';
                
                // Remove hover highlight
                if (!e.target.isDragging()) {
                    e.target.to({ scaleX: 1, scaleY: 1, duration: 0.1 });
                }
              }}
            >
              {/* Selection Halo */}
              {isSelected && (
                 <Circle radius={22} stroke={baseColor} strokeWidth={2} opacity={0.4} />
              )}
              
              {/* Player Body */}
              <Circle 
                radius={radius} 
                fill={baseColor} 
                stroke={isOffense ? "#111827" : "#FFF"} 
                strokeWidth={2} 
                shadowColor="black"
                shadowBlur={4}
                shadowOpacity={0.3}
                shadowOffset={{ x: 0, y: 2 }}
              />
              
              {/* Player Label */}
              <Text
                text={player.label}
                fontSize={14}
                fontStyle="bold"
                fontFamily="Inter, system-ui, sans-serif"
                fill={textColor}
                align="center"
                verticalAlign="middle"
                offsetX={player.label.length > 1 ? 8 : 4} 
                offsetY={7}
                listening={false} // Let clicks pass through to Group
              />
            </Group>
          );
        })}
      </>
    );
  }
);