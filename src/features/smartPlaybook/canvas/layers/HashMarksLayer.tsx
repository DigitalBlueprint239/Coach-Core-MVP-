import React, { useMemo } from 'react';
import { Layer, Line } from 'react-konva';
import {
  FIELD_LOGICAL_WIDTH,
  FIELD_LENGTH_YARDS,
  PIXELS_PER_YARD,
} from '../constants';

// Hash mark positions (yards from sideline)
const HASH_OFFSETS_YARDS = {
  HS: 17.78,   // High School: 53'4"
  NCAA: 20,    // College: 60'
  NFL: 23.58,  // Pro: 70'9"
};

interface HashMarksLayerProps {
  variant?: 'HS' | 'NCAA' | 'NFL';
  zoom: number;
}

export const HashMarksLayer: React.FC<HashMarksLayerProps> = ({ variant = 'HS', zoom }) => {
  // Fade in at zoom >= 0.5 (research requirement)
  if (zoom < 0.5) return null;

  // Calculate fading opacity for smooth entry
  const opacity = Math.min(1, (zoom - 0.5) / 0.2); // Fade 0.5 -> 0.7

  // Hash marks are 24 inches (2 feet) long. 2 feet = 0.666 yards.
  const HASH_LENGTH_YARDS = 2 / 3;

  const marks = useMemo(() => {
    const elements: JSX.Element[] = [];
    const hashOffsetPx = HASH_OFFSETS_YARDS[variant] * PIXELS_PER_YARD;
    const hashLengthPx = HASH_LENGTH_YARDS * PIXELS_PER_YARD;
    
    // Hash X Positions
    const leftHashX = hashOffsetPx;
    const rightHashX = FIELD_LOGICAL_WIDTH - hashOffsetPx;
    
    // Scale stroke width inversely to zoom to maintain hairline appearance
    const strokeWidth = 1 / zoom;

    // Generate hashes for every yard
    for (let yard = 1; yard < FIELD_LENGTH_YARDS; yard++) {
      // Logic check: Even if a grid line exists, the hash mark is a distinct, brighter tick.
      // We draw it for every yard to ensure proper alignment references.
      
      const y = yard * PIXELS_PER_YARD + 0.5; // +0.5 for crisp rendering

      // Left Hash
      elements.push(
        <Line
          key={`hash-l-${yard}`}
          points={[
            leftHashX - hashLengthPx / 2, y,
            leftHashX + hashLengthPx / 2, y
          ]}
          stroke="#FFFFFF"
          strokeWidth={strokeWidth}
          opacity={opacity * 0.8} // Slightly brighter than minor grid lines
          listening={false}
        />
      );

      // Right Hash
      elements.push(
        <Line
          key={`hash-r-${yard}`}
          points={[
            rightHashX - hashLengthPx / 2, y,
            rightHashX + hashLengthPx / 2, y
          ]}
          stroke="#FFFFFF"
          strokeWidth={strokeWidth}
          opacity={opacity * 0.8}
          listening={false}
        />
      );
    }
    return elements;
  }, [variant, zoom, opacity]);

  return (
    <Layer listening={false}>
      {marks}
    </Layer>
  );
};
