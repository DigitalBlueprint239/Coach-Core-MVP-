import React from 'react';
import { Group, Rect } from 'react-konva';
import { CANVAS, CoordinateConverter } from '../../../../utils/CoordinateConverter';
import { usePlaybookView } from '../../../../contexts/PlaybookViewContext';

export const FieldSurfaceLayer: React.FC = () => {
  const { fieldLighting } = usePlaybookView();
  const width = CANVAS.WIDTH;
  const height = CANVAS.HEIGHT;

  return (
    <Group listening={false}>
      {/* 1. Base Deep Turf */}
      <Rect
        x={0} y={0} width={width} height={height}
        fill="#080A08"
      />
      
      {/* 2. Stadium Lighting Radial Glow (Focused on LOS) */}
      <Rect
        x={0} y={0} width={width} height={height}
        fillRadialGradientStartPoint={{ x: CANVAS.CENTER_X, y: CoordinateConverter.LOS_SCREEN_Y }}
        fillRadialGradientStartRadius={0}
        fillRadialGradientEndPoint={{ x: CANVAS.CENTER_X, y: CoordinateConverter.LOS_SCREEN_Y }}
        fillRadialGradientEndRadius={width * 1.2}
        fillRadialGradientColorStops={[
          0, `rgba(34, 150, 100, ${0.15 * fieldLighting})`, // Turf green glow
          0.6, '#0C110C',
          1, '#050705'
        ]}
      />

      {/* 3. Tactical Vignette (Focuses center field) */}
      <Rect
        x={0} y={0} width={width} height={height}
        fillLinearGradientStartPoint={{ x: 0, y: 0 }}
        fillLinearGradientEndPoint={{ x: width, y: 0 }}
        fillLinearGradientColorStops={[
          0, 'rgba(0,0,0,0.6)',
          0.2, 'rgba(0,0,0,0)',
          0.8, 'rgba(0,0,0,0)',
          1, 'rgba(0,0,0,0.6)'
        ]}
      />
    </Group>
  );
};