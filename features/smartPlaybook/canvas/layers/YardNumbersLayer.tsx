import React from 'react';
import { Group, Text } from 'react-konva';
// Fix: Use CoordinateConverter instead of missing fieldCoordinates module
import { CANVAS, CoordinateConverter } from '../../../../utils/CoordinateConverter';

interface YardNumbersLayerProps {
  yardLine: number;
}

export const YardNumbersLayer: React.FC<YardNumbersLayerProps> = ({ yardLine }) => {
  const numbers: React.ReactElement[] = [];
  
  const startLine = Math.floor((yardLine - 20) / 10) * 10;
  const endLine = Math.ceil((yardLine + 20) / 10) * 10;

  for (let line = startLine; line <= endLine; line += 10) {
    if (line <= 0 || line >= 100) continue;
    
    // yards relative to ball = fieldY in tactical system
    const fieldY = line - yardLine;
    const screenPos = CoordinateConverter.fieldToScreen(0, fieldY);
    
    if (screenPos.y < 0 || screenPos.y > CANVAS.HEIGHT) continue;
    
    const displayNum = line > 50 ? 100 - line : line;
    
    numbers.push(
      <Text
        key={`nl-${line}`}
        x={120}
        y={screenPos.y}
        text={displayNum.toString()}
        fontSize={32}
        fontFamily="Impact, sans-serif"
        fill="rgba(255, 255, 255, 0.25)"
        rotation={-90}
        offsetX={16}
        offsetY={16}
        listening={false}
      />,
      <Text
        key={`nr-${line}`}
        x={CANVAS.WIDTH - 120}
        y={screenPos.y}
        text={displayNum.toString()}
        fontSize={32}
        fontFamily="Impact, sans-serif"
        fill="rgba(255, 255, 255, 0.25)"
        rotation={90}
        offsetX={16}
        offsetY={16}
        listening={false}
      />
    );
  }
  
  return <Group listening={false}>{numbers}</Group>;
};