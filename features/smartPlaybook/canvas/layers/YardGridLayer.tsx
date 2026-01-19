import React, { useMemo } from 'react';
import { Group, Line, Text } from 'react-konva';
// Fix: Use CoordinateConverter instead of missing fieldCoordinates module
import { CoordinateConverter, CANVAS } from '../../../../utils/CoordinateConverter';

interface YardGridLayerProps {
  yardLine: number;
}

export const YardGridLayer: React.FC<YardGridLayerProps> = ({ yardLine }) => {
  const visibleLines = useMemo(() => {
    const lines = [];
    // Render 20 yards above and below LOS
    for (let offset = -20; offset <= 20; offset++) {
      const currentYard = yardLine + offset;
      if (currentYard < 0 || currentYard > 100) continue;
      
      // PROJECT: Convert this yard line to a screen Y coordinate
      // In our system, fieldY 0 is the LOS.
      const fieldY = offset; 
      const screenPos = CoordinateConverter.fieldToScreen(0, fieldY);
      
      lines.push({ 
        yard: currentYard, 
        y: screenPos.y, 
        isMajor: currentYard % 5 === 0 
      });
    }
    return lines;
  }, [yardLine]);

  return (
    <Group listening={false}>
      {visibleLines.map(({ yard, y, isMajor }) => (
        <Group key={yard}>
          <Line
            points={[0, y, CANVAS.WIDTH, y]}
            stroke={isMajor ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.05)'}
            strokeWidth={isMajor ? 1 : 0.5}
          />
          {isMajor && (
            <>
              <Text
                x={20}
                y={y - 12}
                text={yard <= 50 ? String(yard) : String(100 - yard)}
                fill="rgba(255, 255, 255, 0.2)"
                fontSize={12}
                fontFamily="Impact, monospace"
              />
              <Text
                x={CANVAS.WIDTH - 40}
                y={y - 12}
                text={yard <= 50 ? String(yard) : String(100 - yard)}
                fill="rgba(255, 255, 255, 0.2)"
                fontSize={12}
                fontFamily="Impact, monospace"
              />
            </>
          )}
        </Group>
      ))}
    </Group>
  );
};