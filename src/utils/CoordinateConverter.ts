// src/utils/CoordinateConverter.ts

// === CANONICAL CANVAS SPECS ===
export const CANVAS = {
  WIDTH: 1000,
  HEIGHT: 600,
  CENTER_X: 500,
  LOS_SCREEN_Y: 360, // Fixed 60% depth anchor
} as const;

// === FIELD GEOMETRY (YARDS) ===
export const FIELD = {
  WIDTH_YARDS: 53.33,
  VISIBLE_DEPTH_YARDS: 32, // Viewable yardage window
} as const;

// === CONVERSION FACTORS ===
export const PIXELS_PER_YARD_X = CANVAS.WIDTH / FIELD.WIDTH_YARDS;
export const PIXELS_PER_YARD_Y = CANVAS.HEIGHT / FIELD.VISIBLE_DEPTH_YARDS;

/**
 * Projects Tactical Yards to Canvas Pixels.
 * fieldX: Horizontal yards from center (neg = left, pos = right, 0 = ball)
 * fieldY: Vertical yards from LOS (neg = downfield, pos = backfield, 0 = LOS)
 */
export function fieldToScreen(fieldX: number, fieldY: number) {
  return {
    x: CANVAS.CENTER_X + (fieldX * PIXELS_PER_YARD_X),
    y: CANVAS.LOS_SCREEN_Y + (fieldY * PIXELS_PER_YARD_Y),
  };
}

/**
 * Projects Canvas Pixels back to Tactical Yards.
 */
export function screenToField(screenX: number, screenY: number) {
  return {
    fieldX: (screenX - CANVAS.CENTER_X) / PIXELS_PER_YARD_X,
    fieldY: (screenY - CANVAS.LOS_SCREEN_Y) / PIXELS_PER_YARD_Y,
  };
}

/**
 * Bounds checking for tactical movement.
 */
export function clampToField(fieldX: number, fieldY: number) {
  const halfWidth = FIELD.WIDTH_YARDS / 2;
  return {
    fieldX: Math.max(-halfWidth, Math.min(halfWidth, fieldX)),
    fieldY: Math.max(-25, Math.min(10, fieldY)),
  };
}

export const CoordinateConverter = {
  CANVAS,
  FIELD,
  fieldToScreen,
  screenToField,
  clampToField,
  PIXELS_PER_YARD_X,
  PIXELS_PER_YARD_Y,
  LOS_SCREEN_Y: CANVAS.LOS_SCREEN_Y,
  CENTER_X: CANVAS.CENTER_X,
};
