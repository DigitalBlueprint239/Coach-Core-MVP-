import React from "react";
import { Group, Circle, Text } from "react-konva";
import { Player, FieldPosition } from "../types";
import { usePlaybookView } from "../contexts/PlaybookViewContext";
import { CoordinateConverter } from "../utils/CoordinateConverter";

const COLORS = {
  offense: "#22D3EE",
  defense: "#F97316",
  text: "#FFFFFF"
};

type PlayerLayerProps = {
  players: Player[];
  onPlayerMove: (playerId: string, position: FieldPosition) => void;
  onStartRouteForPlayer?: (playerId: string, x: number, y: number) => void;
};

export const PlayerLayer: React.FC<PlayerLayerProps> = ({ players, onPlayerMove, onStartRouteForPlayer }) => {
  const { selectedPlayerId, setSelectedPlayerId, interactionMode } = usePlaybookView();

  return (
    <>
      {players.map((player) => {
        // v8.0 Canonical position mapping: Field Yards -> Screen Pixels
        const screenPos = CoordinateConverter.fieldToScreen(
          player.position.fieldX, 
          player.position.fieldY
        );
          
        const isSelected = selectedPlayerId === player.id;
        const color = player.side === 'offense' ? COLORS.offense : COLORS.defense;

        return (
          <Group
            key={player.id}
            x={screenPos.x}
            y={screenPos.y}
            draggable={interactionMode === 'select'}
            onClick={(e) => {
              e.cancelBubble = true;
              setSelectedPlayerId(player.id);
              if (interactionMode === 'route' && onStartRouteForPlayer) {
                onStartRouteForPlayer(player.id, screenPos.x, screenPos.y);
              }
            }}
            onDragEnd={(e) => {
              // Convert screen pixels back to tactical yards
              const fieldPos = CoordinateConverter.screenToField(e.target.x(), e.target.y());
              const clamped = CoordinateConverter.clampToField(fieldPos.fieldX, fieldPos.fieldY);
              
              onPlayerMove(player.id, clamped);
            }}
          >
            {isSelected && <Circle radius={22} stroke={color} strokeWidth={2} opacity={0.5} />}
            <Circle
              radius={16}
              fill={color}
              stroke="#FFF"
              strokeWidth={2}
              shadowBlur={isSelected ? 10 : 2}
            />
            <Text
              text={player.label}
              fontSize={11}
              fontStyle="bold"
              fill={player.side === 'offense' ? '#000' : '#FFF'}
              align="center"
              verticalAlign="middle"
              offsetX={6}
              offsetY={5}
              listening={false}
            />
          </Group>
        );
      })}
    </>
  );
};