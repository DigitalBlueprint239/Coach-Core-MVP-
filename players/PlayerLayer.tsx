
import React from "react";
import { Group, Circle, Text } from "react-konva";
import { Player } from "../types";
import { usePlaybookView } from "../contexts/PlaybookViewContext";
import { CoordinateConverter } from "../utils/CoordinateConverter";

const COLOR_OFFENSE = "#22D3EE";
const COLOR_DEFENSE = "#F97316";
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
          if (!player || !player.position) return null;
          
          const isSelected = selectedPlayerId === player.id;
          const isOffense = player.side === 'offense';
          const baseColor = isOffense ? COLOR_OFFENSE : COLOR_DEFENSE;
          const textColor = isOffense ? COLOR_TEXT_OFFENSE : COLOR_TEXT_DEFENSE;
          
          const radius = isSelected ? 17 : 15;
          const isDraggable = interactionMode === 'select';

          // DUMB PROJECTION: Convert Yard Source to Screen Sink
          const screenPos = CoordinateConverter.fieldToScreen(
            player.position.fieldX,
            player.position.fieldY
          );

          return (
            <Group
              key={player.id}
              x={screenPos.x}
              y={screenPos.y}
              draggable={isDraggable} 
              onClick={(e) => {
                e.cancelBubble = true;
                if (interactionMode === 'route') {
                   onStartRouteForPlayer(player.id, screenPos.x, screenPos.y);
                }
                setSelectedPlayerId(player.id);
              }}
              onDragStart={(e) => {
                if (e.target.getLayer()) {
                  e.target.to({ opacity: 0.8, scaleX: 1.1, scaleY: 1.1, duration: 0.1 });
                }
              }}
              onDragEnd={(e) => {
                if (e.target.getLayer()) {
                  e.target.to({ opacity: 1, scaleX: 1, scaleY: 1, duration: 0.1 });
                }
                // Notify parent using logical coordinates
                onPlayerMove(player.id, e.target.x(), e.target.y());
              }}
            >
              {isSelected && (
                 <Circle radius={22} stroke={baseColor} strokeWidth={2} opacity={0.4} />
              )}
              
              <Circle 
                radius={radius} 
                fill={baseColor} 
                stroke={isOffense ? "#111827" : "#FFF"} 
                strokeWidth={2} 
                shadowColor="black"
                shadowBlur={4}
                shadowOpacity={0.3}
              />
              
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
                listening={false}
              />
            </Group>
          );
        })}
      </>
    );
  }
);
