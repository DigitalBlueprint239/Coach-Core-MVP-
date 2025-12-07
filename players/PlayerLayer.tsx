import React from "react";
import { Group, Circle, Text } from "react-konva";
import { Player } from "../types";
import { usePlaybookView } from "../contexts/PlaybookViewContext";

// Constants from design system
const COLOR_OFFENSE = "#FF4F00";
const COLOR_DEFENSE = "#0066FF";
const COLOR_TEXT_OFFENSE = "#FFFFFF";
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
                // Scale up effect
                e.target.to({ scaleX: 1.1, scaleY: 1.1, duration: 0.1 });
              }}
              onMouseLeave={(e) => {
                const container = e.target.getStage()?.container();
                if (container) container.style.cursor = 'default';
                // Scale down effect
                e.target.to({ scaleX: 1, scaleY: 1, duration: 0.1 });
              }}
            >
              {/* Selection Halo */}
              {isSelected && (
                 <Circle radius={18} stroke="#ffffff" strokeWidth={2} opacity={0.6} shadowColor="black" shadowBlur={4} />
              )}
              
              {/* Main Body */}
              <Circle 
                radius={14} 
                fill={baseColor} 
                stroke="#FFFFFF" 
                strokeWidth={2} 
                shadowColor="black"
                shadowBlur={3}
                shadowOpacity={0.3}
                shadowOffset={{ x: 0, y: 2 }}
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
                offsetX={4.5} // Approximate centering tweak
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