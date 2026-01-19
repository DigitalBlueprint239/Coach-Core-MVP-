import React, { useMemo } from 'react';
import { Layer, Line } from 'react-konva';
import {
  FIELD_LOGICAL_WIDTH,
  FIELD_LENGTH_YARDS,
  PIXELS_PER_YARD,
  FIELD_COLORS
} from '../constants';

interface YardGridLayerProps {
  zoom: number;
}

export const YardGridLayer: React.FC<YardGridLayerProps> = ({ zoom }) => {
  // Memoize lines to prevent recalculation on every render unless zoom changes
  const lines = useMemo(() => {
    const elements: JSX.Element[] = [];
    const width = FIELD_LOGICAL_WIDTH;
    const lengthYards = FIELD_LENGTH_YARDS;

    // Major lines every 5 yards
    for (let yard = 0; yard <= lengthYards; yard += 5) {
      const y = yard * PIXELS_PER_YARD + 0.5; // +0.5 offset for crisp 1px rendering
      const isTenYard = yard % 10 === 0;
      
      elements.push(
        <Line
          key={`major-${yard}`}
          points={[0, y, width, y]}
          stroke="#FFFFFF"
          // Scale stroke width inversely with zoom to maintain visual thickness
          strokeWidth={(isTenYard ? 2 : 1) / zoom}
          opacity={isTenYard ? 0.8 : 0.5}
          listening={false} // Performance: Disable interaction
        />
      );
    }

    return elements;
  }, [zoom]);

  const minorLines = useMemo(() => {
    // Optimization: Don't render minor lines when zoomed out
    if (zoom < 0.8) return null;

    const elements: JSX.Element[] = [];
    const width = FIELD_LOGICAL_WIDTH;
    const lengthYards = FIELD_LENGTH_YARDS;
    
    // Fade in effect for smooth transition
    const minorOpacity = Math.min(1, (zoom - 0.8) / 0.4); // 0.8 -> 1.2 zoom range

    for (let yard = 1; yard < lengthYards; yard++) {
      if (yard % 5 === 0) continue; // Skip where major lines are

      const y = yard * PIXELS_PER_YARD + 0.5;
      elements.push(
        <Line
          key={`minor-${yard}`}
          points={[0, y, width, y]}
          stroke="#FFFFFF"
          strokeWidth={0.5 / zoom}
          opacity={0.3 * minorOpacity}
          listening={false}
        />
      );
    }
    return elements;
  }, [zoom]);

  const sidelines = useMemo(() => {
    const width = FIELD_LOGICAL_WIDTH;
    const height = FIELD_LENGTH_YARDS * PIXELS_PER_YARD;
    
    return (
      <>
        <Line
          key="sideline-left"
          points={[0.5, 0, 0.5, height]}
          stroke="#FFFFFF"
          strokeWidth={2 / zoom}
          opacity={0.8}
          listening={false}
        />
        <Line
          key="sideline-right"
          points={[width - 0.5, 0, width - 0.5, height]}
          stroke="#FFFFFF"
          strokeWidth={2 / zoom}
          opacity={0.8}
          listening={false}
        />
      </>
    );
  }, [zoom]);

  return (
    <Layer listening={false}>
      {lines}
      {minorLines}
      {sidelines}
    </Layer>
  );
};