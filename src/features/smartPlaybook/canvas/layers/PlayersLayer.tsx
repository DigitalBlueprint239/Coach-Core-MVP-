import React, { useCallback } from 'react';
import { Layer, Group, Circle, Text, Ring } from 'react-konva';
import Konva from 'konva';
import { Player } from '../../../types';

// Default color for all offensive players (clean, unified look)
const DEFAULT_PLAYER_COLOR = '#3b82f6'; // Blue
const DEFENSE_COLOR = '#DE8F05'; // Orange
const SELECTION_COLOR = '#FFD700'; // Gold

// OPTIONAL: Position-specific colors (only used if usePositionColors=true)
const POSITION_COLORS: Record<string, string> = {
  QB: '#ef4444',
  RB: '#22c55e',
  FB: '#22c55e',
  R:  '#22c55e',
  WR: '#3b82f6',
  X:  '#3b82f6',
  Z:  '#3b82f6',
  TE: '#f59e0b',
  Y:  '#f59e0b',
  H:  '#f59e0b',
  S:  '#f59e0b',
  W:  '#3b82f6',
  OL: '#6b7280',
  C:  '#6b7280',
  LG: '#6b7280',
  RG: '#6b7280',
  LT: '#6b7280',
  RT: '#6b7280',
};

interface PlayersLayerProps {
  players: Player[];
  selectedPlayerId: string | null;
  onPlayerClick: (id: string, x: number, y: number) => void;
  onPlayerMove: (id: string, x: number, y: number) => void;
  onPlayerMount?: (id: string, node: Konva.Group | null) => void;
  snapToGrid: (x: number, y: number) => { x: number; y: number };
  isDraggable: boolean;
  usePositionColors?: boolean; // OPTIONAL: Enable position-based coloring
  defaultColor?: string; // OPTIONAL: Override default color for all players
}

export const PlayersLayer: React.FC<PlayersLayerProps> = ({
  players,
  selectedPlayerId,
  onPlayerClick,
  onPlayerMove,
  onPlayerMount,
  snapToGrid,
  isDraggable,
  usePositionColors = false,
  defaultColor = DEFAULT_PLAYER_COLOR,
}) => {
  // Determine player color with priority: custom > position > default
  const getPlayerColor = useCallback((player: Player): string => {
    // Defense always distinct unless explicitly overridden by custom color
    if (player.side === 'defense') {
      return player.color || DEFENSE_COLOR;
    }

    // Priority 1: Custom per-player color
    if (player.color) return player.color;
    
    // Priority 2: Position-based color (if enabled)
    if (usePositionColors) {
      return POSITION_COLORS[player.role] || defaultColor;
    }
    
    // Priority 3: Default color
    return defaultColor;
  }, [usePositionColors, defaultColor]);

  const handleDragMove = useCallback((e: Konva.KonvaEventObject<DragEvent>) => {
    const node = e.target;
    // Snap logic during drag for visual feedback
    const snapped = snapToGrid(node.x(), node.y());
    node.position(snapped);
  }, [snapToGrid]);

  const handleDragEnd = useCallback((e: Konva.KonvaEventObject<DragEvent>, playerId: string) => {
    const node = e.target;
    const snapped = snapToGrid(node.x(), node.y());
    onPlayerMove(playerId, snapped.x, snapped.y);
  }, [onPlayerMove, snapToGrid]);

  return (
    <Layer>
      {players.map((player) => {
        const isSelected = player.id === selectedPlayerId;
        const color = getPlayerColor(player);

        return (
          <Group
            key={player.id}
            ref={(node) => {
              if (onPlayerMount) {
                onPlayerMount(player.id, node);
              }
            }}
            x={player.position.x}
            y={player.position.y}
            draggable={isDraggable}
            onDragMove={handleDragMove}
            onDragEnd={(e) => handleDragEnd(e, player.id)}
            onClick={(e) => {
              e.cancelBubble = true;
              onPlayerClick(player.id, player.position.x, player.position.y);
            }}
            onTap={(e) => {
              e.cancelBubble = true;
              onPlayerClick(player.id, player.position.x, player.position.y);
            }}
            onMouseEnter={(e) => {
              const stage = e.target.getStage();
              if (stage) stage.container().style.cursor = isDraggable ? 'grab' : 'pointer';
              // Hover effect: Scale up slightly
              e.target.to({ scaleX: 1.1, scaleY: 1.1, duration: 0.1 });
            }}
            onMouseLeave={(e) => {
              const stage = e.target.getStage();
              if (stage) stage.container().style.cursor = 'default';
              // Hover out
              e.target.to({ scaleX: 1, scaleY: 1, duration: 0.1 });
            }}
          >
            {/* Selection glow ring */}
            {isSelected && (
              <Ring
                innerRadius={18}
                outerRadius={24}
                fill={SELECTION_COLOR}
                opacity={0.4}
                listening={false}
              />
            )}
            
            {/* Player circle */}
            <Circle
              radius={16}
              fill={color}
              stroke={isSelected ? SELECTION_COLOR : '#FFFFFF'}
              strokeWidth={isSelected ? 3 : 2}
              shadowBlur={isSelected ? 12 : 4}
              shadowColor={isSelected ? SELECTION_COLOR : 'black'}
              shadowOpacity={isSelected ? 0.6 : 0.3}
            />
            
            {/* Position label (Above Player) */}
            <Text
              y={-28}
              text={player.label || player.role}
              fontSize={10}
              fontFamily="system-ui, Arial, sans-serif"
              fontStyle="bold"
              fill="#FFFFFF"
              align="center"
              width={40}
              x={-20}
              listening={false}
            />
          </Group>
        );
      })}
    </Layer>
  );
};