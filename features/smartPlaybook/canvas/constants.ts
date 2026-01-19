import { COLORS, getPositionColor } from '../../../theme/colors';

// Re-export colors for canvas components
export { COLORS, getPositionColor };

// Field Logic
export const FIELD_LOGICAL_WIDTH = 1000;
export const FIELD_LOGICAL_HEIGHT = 600; // Logical viewport height
export const LOS_Y = FIELD_LOGICAL_HEIGHT * 0.6; // 360 - Fixed LOS position

export const FIELD_WIDTH_YARDS = 53.33;
export const FIELD_LENGTH_YARDS = 120; // Full field (100 yds + 2x10yd endzones)

// Calculated Metrics
export const PIXELS_PER_YARD = FIELD_LOGICAL_WIDTH / FIELD_WIDTH_YARDS; // ~18.75 px/yd

// Visual Tokens (Synced with Theme)
export const FIELD_COLORS = {
  turfBase: COLORS.field.turfBase,
  turfStripe: COLORS.field.turfStripe,
  line: COLORS.field.lineWhite,
  hash: COLORS.field.lineWhite,
  text: 'rgba(255,255,255,0.3)',
};

export const HASH_OFFSET_YARDS = 17.78; // HS Standard

// Additional Constants for Canvas Components
export const HASH_OFFSETS = {
  HS: 17.78,
  NCAA: 20,
  NFL: 23.58,
} as const;

export type HashVariant = keyof typeof HASH_OFFSETS;

export const ZOOM_THRESHOLDS = {
  hashMarks: 0.5,
  yardNumbers: 0.6,
  minorYardLines: 0.8,
};

export const PLAYER = {
  radius: 16,
  strokeWidth: 2,
  selectedStrokeWidth: 3,
  labelFontSize: 10,
  labelOffset: -28,
};

export const BALL = {
  length: 15,
  width: 10,
  radiusX: 5,
  radiusY: 7.5, // length / 2
};

export const ROUTE = {
  strokeWidth: 3,
  selectedStrokeWidth: 5,
  arrowSize: 12,
  anchorRadius: 10,
  controlPointRadius: 8,
};