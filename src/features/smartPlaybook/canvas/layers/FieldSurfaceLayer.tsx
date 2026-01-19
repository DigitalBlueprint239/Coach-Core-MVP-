import React, { useEffect, useRef } from 'react';
import { Layer, Rect } from 'react-konva';
import Konva from 'konva';
import { 
  FIELD_WIDTH_YARDS, 
  FIELD_LENGTH_YARDS, 
  PIXELS_PER_YARD, 
  FIELD_COLORS 
} from '../constants';

export const FieldSurfaceLayer: React.FC = () => {
  const layerRef = useRef<Konva.Layer>(null);

  // Cache layer after first render for performance (static background)
  useEffect(() => {
    if (layerRef.current) {
      layerRef.current.cache();
    }
  }, []);

  const stripes: JSX.Element[] = [];
  const widthPx = FIELD_WIDTH_YARDS * PIXELS_PER_YARD;
  const stripeHeightPx = 5 * PIXELS_PER_YARD;

  // Generate alternating stripes every 5 yards
  for (let yard = 0; yard < FIELD_LENGTH_YARDS; yard += 5) {
    const isLight = (yard / 5) % 2 === 0;
    
    // We draw the base color as a large rect below, so we only need to draw the alternating stripes
    if (!isLight) {
      stripes.push(
        <Rect
          key={`stripe-${yard}`}
          x={0}
          y={yard * PIXELS_PER_YARD}
          width={widthPx}
          height={stripeHeightPx}
          fill={FIELD_COLORS.turfStripe}
          listening={false} // Performance: no events on static elements
        />
      );
    }
  }

  return (
    <Layer ref={layerRef} listening={false}>
      {/* Base turf (Light Color) */}
      <Rect
        x={0}
        y={0}
        width={widthPx}
        height={FIELD_LENGTH_YARDS * PIXELS_PER_YARD}
        fill={FIELD_COLORS.turfBase}
      />
      {/* Darker Stripes Overlay */}
      {stripes}
    </Layer>
  );
};
