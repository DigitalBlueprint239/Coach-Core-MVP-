
import React from 'react';
import { Group, Circle, Text, Ring } from 'react-konva';
import { Player, FieldPosition } from '../../../../types';
import { COLORS } from '../../../../theme/colors';
import { CoordinateConverter } from '../../../../utils/CoordinateConverter';

interface PlayersLayerProps {
  players: Player[];
  selectedPlayerIds: string[];
  onPlayerClick: (id: string, x: number, y: number, multi: boolean) => void;
  onPlayerMove: (id: string, position: FieldPosition, isFinal: boolean) => void;
  isDraggable: boolean;
  defaultColor?: string;
  onPlayerMount?: (id: string, node: any) => void;
}

export const PlayersLayer: React.FC<PlayersLayerProps> = ({
  players = [],
  selectedPlayerIds = [],
  onPlayerClick,
  onPlayerMove,
  isDraggable,
  defaultColor = COLORS.accent.primary,
  onPlayerMount,
}) => {
  return (
    <Group>
      {players.map((player) => {
        if (!player || !player.position) return null;
        
        const screenPos = CoordinateConverter.fieldToScreen(
          player.position.fieldX, 
          player.position.fieldY
        );

        const isSelected = selectedPlayerIds.includes(player.id);
        const color = player.side === 'defense' ? COLORS.positions.DEF : defaultColor;

        return (
          <Group
            key={player.id}
            ref={(node) => {
              if (node && node.getLayer()) {
                onPlayerMount?.(player.id, node);
              }
            }}
            x={screenPos.x}
            y={screenPos.y}
            draggable={isDraggable}
            onDragMove={(e) => {
              const absPos = e.target.position();
              const fieldPos = CoordinateConverter.screenToField(absPos.x, absPos.y);
              const clamped = CoordinateConverter.clampToField(fieldPos.fieldX, fieldPos.fieldY);
              onPlayerMove(player.id, clamped, false);
            }}
            onDragEnd={(e) => {
              const absPos = e.target.position();
              const fieldPos = CoordinateConverter.screenToField(absPos.x, absPos.y);
              const clamped = CoordinateConverter.clampToField(fieldPos.fieldX, fieldPos.fieldY);
              onPlayerMove(player.id, clamped, true);
            }}
            onClick={(e) => {
              e.cancelBubble = true;
              onPlayerClick(player.id, screenPos.x, screenPos.y, e.evt.shiftKey);
            }}
            onTap={(e) => {
              e.cancelBubble = true;
              onPlayerClick(player.id, screenPos.x, screenPos.y, e.evt.shiftKey);
            }}
          >
            {isSelected && (
              <Ring innerRadius={18} outerRadius={24} fill="#FACC15" opacity={0.4} />
            )}
            <Circle
              radius={16}
              fill={color}
              stroke="#FFFFFF"
              strokeWidth={2}
            />
            <Text
              y={-28}
              x={-20}
              width={40}
              text={player.label}
              fontSize={10}
              fontStyle="bold"
              fill="#FFFFFF"
              align="center"
              listening={false}
            />
          </Group>
        );
      })}
    </Group>
  );
};
