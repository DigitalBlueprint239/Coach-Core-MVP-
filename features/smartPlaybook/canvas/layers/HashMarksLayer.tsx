import React, { useMemo } from 'react';
import { Group, Line } from 'react-konva';
// Fix: Use CoordinateConverter instead of missing fieldCoordinates module
import { CoordinateConverter } from '../../../../utils/CoordinateConverter';

interface HashMarksLayerProps {
  variant: 'HS' | 'NCAA' | 'NFL';
  yardLine: number;
}

const HASH_OFFSETS = {
  HS: 17.78,
  NCAA: 20.0,
  NFL: 23.58
};

export const HashMarksLayer: React.FC<HashMarksLayerProps> = ({ variant, yardLine }) => {
  const hashMarks = useMemo(() => {
    const marks: React.ReactElement[] = [];
    const offset = HASH_OFFSETS[variant] || HASH_OFFSETS.HS;
    const halfWidth = 53.33 / 2;
    
    // Left and Right hash horizontal positions in Yards from center
    const fieldX_Left = -(halfWidth - offset);
    const fieldX_Right = (halfWidth - offset);

    // Render range around the current view
    for (let i = -20; i <= 20; i++) {
      const currentYard = yardLine + i;
      if (currentYard < 0 || currentYard > 100) continue;

      // In tactical system, fieldY 0 is LOS.
      const fieldY = i; 
      
      const posL = CoordinateConverter.fieldToScreen(fieldX_Left, fieldY);
      const posR = CoordinateConverter.fieldToScreen(fieldX_Right, fieldY);

      marks.push(
        <Line
          key={`hl-${currentYard}`}
          points={[posL.x - 4, posL.y, posL.x + 4, posL.y]}
          stroke="rgba(255, 255, 255, 0.4)"
          strokeWidth={1}
          listening={false}
        />,
        <Line
          key={`hr-${currentYard}`}
          points={[posR.x - 4, posR.y, posR.x + 4, posR.y]}
          stroke="rgba(255, 255, 255, 0.4)"
          strokeWidth={1}
          listening={false}
        />
      );
    }
    return marks;
  }, [variant, yardLine]);

  return <Group listening={false}>{hashMarks}</Group>;
};