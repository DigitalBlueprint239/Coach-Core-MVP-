import React, { useMemo } from 'react';
import { Layer, Text } from 'react-konva';
import {
  FIELD_LOGICAL_WIDTH,
  PIXELS_PER_YARD,
  FIELD_COLORS
} from '../constants';

interface YardNumbersLayerProps {
  zoom: number;
}

// Calculate font size based on zoom level to keep numbers readable but not overwhelming
function getYardNumberSize(zoom: number): number {
  if (zoom < 0.6) return 0;
  if (zoom < 0.9) return 20; // Adjusted for logical pixel scale (~2x visible size due to scale)
  if (zoom < 1.2) return 30;
  if (zoom < 2.0) return 40;
  return 50;
}

// Opacity fade-in logic
function getYardNumberOpacity(zoom: number): number {
  if (zoom < 0.5) return 0;
  if (zoom < 0.6) return (zoom - 0.5) / 0.1 * 0.3; // Fade 0 -> 0.3
  return 0.3; // Max opacity
}

export const YardNumbersLayer: React.FC<YardNumbersLayerProps> = ({ zoom }) => {
  const fontSize = getYardNumberSize(zoom);
  const opacity = getYardNumberOpacity(zoom);
  
  const textElements = useMemo(() => {
    if (fontSize === 0 || opacity === 0) return [];

    // Yard lines: 10, 20, 30, 40, 50, 40, 30, 20, 10
    // Absolute yards from top (y=0): 
    // 10yd line = 20 absolute (10 endzone + 10 field)
    // 50yd line = 60 absolute
    const numbers = [10, 20, 30, 40, 50, 40, 30, 20, 10];
    
    // X positions for numbers (near sidelines)
    const leftNumX = 4 * PIXELS_PER_YARD;
    const rightNumX = FIELD_LOGICAL_WIDTH - (4 * PIXELS_PER_YARD);

    return numbers.flatMap((num, index) => {
      // Calculate absolute Y position in yards
      // Index 0 (Number 10) is at 20 yards absolute
      const absoluteYards = (index * 10) + 20; 
      const y = absoluteYards * PIXELS_PER_YARD;
      
      // We scale the font size inversely slightly if we wanted constant screen size,
      // but here we want them to feel like part of the field that grows, 
      // just with steps to avoid being microscopic.
      // We use the fixed fontSize calculated above which is relative to the canvas coordinate system.
      // Since the Stage is scaled by `zoom`, a fixed font size here actually grows on screen.
      // To counteract growing too huge, we might divide by zoom if we wanted fixed SCREEN size.
      // The requirement says "Font size scales with zoom", implying larger size at larger zoom?
      // Actually, usually you want text to remain relatively readable. 
      // Let's stick to the research requirement sizes but apply inversely to scale if they are meant to be "10px" on screen.
      // However, Konva Text fontSize is in canvas units.
      // If we use fixed numbers (20, 30, 40) they will scale up with the stage zoom.
      // Let's use a base size divided by zoom to keep them manageable, or just fixed logic.
      // Given the prompt specific values (10px, 14px...), those likely refer to SCREEN pixels.
      // So we need: canvasFontSize = screenFontSize / zoom.
      
      const adjustedFontSize = fontSize / zoom;

      return [
        // Left Side Number (Rotated -90 degrees)
        <Text
          key={`num-l-${absoluteYards}`}
          x={leftNumX}
          y={y}
          text={num.toString()}
          fontSize={adjustedFontSize}
          fontFamily="Impact, Arial, sans-serif"
          fontStyle="bold"
          fill="#FFFFFF"
          opacity={opacity}
          rotation={-90}
          align="center"
          verticalAlign="middle"
          offsetX={adjustedFontSize / 2} // Approximate center offset
          offsetY={adjustedFontSize / 3}
          listening={false}
        />,
        // Right Side Number (Rotated 90 degrees)
        <Text
          key={`num-r-${absoluteYards}`}
          x={rightNumX}
          y={y}
          text={num.toString()}
          fontSize={adjustedFontSize}
          fontFamily="Impact, Arial, sans-serif"
          fontStyle="bold"
          fill="#FFFFFF"
          opacity={opacity}
          rotation={90}
          align="center"
          verticalAlign="middle"
          offsetX={adjustedFontSize / 2}
          offsetY={adjustedFontSize / 3}
          listening={false}
        />
      ];
    });
  }, [fontSize, opacity, zoom]);

  if (textElements.length === 0) return null;

  return (
    <Layer listening={false}>
      {textElements}
    </Layer>
  );
};