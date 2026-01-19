import React, { useState, useEffect } from 'react';
import { Layer, Group, Rect, Text, Line } from 'react-konva';
import { CoordinateConverter, CANVAS } from '../../utils/CoordinateConverter';

interface DevHUDProps {
  players: any[];
  routes: any[];
  yardLine: number;
  selectedId: string | null;
  pointerPos: { x: number, y: number } | null;
  historyLength: number;
  futureLength: number;
}

export const DevHUD: React.FC<DevHUDProps> = ({ 
  players, 
  routes, 
  yardLine, 
  selectedId, 
  pointerPos,
  historyLength,
  futureLength 
}) => {
  const [enabled, setEnabled] = useState(localStorage.getItem('DEV_HUD') === 'true');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        const next = !enabled;
        setEnabled(next);
        localStorage.setItem('DEV_HUD', String(next));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [enabled]);

  if (!enabled) return null;

  return (
    <Layer listening={false}>
      {/* Stats Overlay */}
      <Group x={10} y={10}>
        <Rect width={220} height={160} fill="rgba(0,0,0,0.9)" cornerRadius={6} stroke="#22D3EE" strokeWidth={1} />
        <Text
          x={12} y={12}
          text={`🔧 COACH CORE DEV HUD (v8.0)
━━━━━━━━━━━━━━━━━━━━
LOS Yard:   ${yardLine}
LOS Canvas: ${CoordinateConverter.LOS_SCREEN_Y}px
Players:    ${players.length}
Routes:     ${routes.length}
History:    ${historyLength} / ${futureLength}
Selected:   ${selectedId?.split('-')[0] || 'none'}
━━━━━━━━━━━━━━━━━━━━
🟢 Tactical Yards Active
🔴 Legacy Pixels Purged`}
          fill="#22D3EE" fontSize={10} fontFamily="monospace" lineHeight={1.4}
        />
      </Group>

      {/* Crosshairs */}
      {pointerPos && (
        <Group>
          <Line points={[0, pointerPos.y, CANVAS.WIDTH, pointerPos.y]} stroke="#22D3EE" strokeWidth={0.5} dash={[5, 5]} opacity={0.3} />
          <Line points={[pointerPos.x, 0, pointerPos.x, CANVAS.HEIGHT]} stroke="#22D3EE" strokeWidth={0.5} dash={[5, 5]} opacity={0.3} />
          <Rect x={pointerPos.x + 10} y={pointerPos.y + 10} width={90} height={30} fill="rgba(0,0,0,0.7)" cornerRadius={4} />
          <Text 
            x={pointerPos.x + 15} y={pointerPos.y + 15} 
            text={`X: ${pointerPos.x.toFixed(0)}\nY: ${pointerPos.y.toFixed(0)}`} 
            fill="#FFF" fontSize={9} fontFamily="monospace" 
          />
        </Group>
      )}

      {/* LOS Anchor Visualizer */}
      <Line
        points={[0, CoordinateConverter.LOS_SCREEN_Y, CANVAS.WIDTH, CoordinateConverter.LOS_SCREEN_Y]}
        stroke="#FF00FF"
        strokeWidth={1}
        dash={[10, 10]}
        opacity={0.5}
      />

      {/* Player Spatial Audit */}
      {players.map(p => {
        if (!p.position) return null;
        const isSelected = p.id === selectedId;
        const screenPos = CoordinateConverter.fieldToScreen(p.position.fieldX, p.position.fieldY);
        const color = isSelected ? '#FACC15' : '#22D3EE';

        return (
          <Group key={p.id} x={screenPos.x} y={screenPos.y}>
            <Rect x={-18} y={-18} width={36} height={36} stroke={color} strokeWidth={isSelected ? 2 : 1} dash={[2, 2]} />
            <Text 
              y={22} x={-40} width={80} align="center"
              text={`fX: ${p.position.fieldX.toFixed(1)}\nfY: ${p.position.fieldY.toFixed(1)}`} 
              fill={color} fontSize={8} fontFamily="monospace" fontStyle="bold"
            />
          </Group>
        );
      })}
    </Layer>
  );
};