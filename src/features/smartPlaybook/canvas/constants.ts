// Field Logic
export const FIELD_LOGICAL_WIDTH = 1000;
export const FIELD_WIDTH_YARDS = 53.33;
export const FIELD_LENGTH_YARDS = 120; // Full field (100 yds + 2x10yd endzones)

// Calculated Metrics
export const PIXELS_PER_YARD = FIELD_LOGICAL_WIDTH / FIELD_WIDTH_YARDS; // ~18.75 px/yd
export const FIELD_LOGICAL_HEIGHT = FIELD_LENGTH_YARDS * PIXELS_PER_YARD; // 2250 px

// Visual Tokens
export const FIELD_COLORS = {
  turfBase: '#2d5016',
  turfStripe: '#3d6b21',
  line: 'rgba(255,255,255,0.4)',
  hash: 'rgba(255,255,255,0.6)',
  text: 'rgba(255,255,255,0.3)',
};

export const HASH_OFFSET_YARDS = 17.78; // HS Standard
