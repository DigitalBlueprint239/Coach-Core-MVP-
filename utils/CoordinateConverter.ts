/**
 * COACH CORE - COORDINATE CONVERTER (v8.0)
 * 
 * Establishing the Single Source of Truth for spatial data.
 * The application stores positions in Tactical Yards (fieldX, fieldY)
 * and renders them to Logical Canvas Pixels (x, y).
 */

// === CANONICAL CANVAS SPECS ===
export const CANVAS = {
  WIDTH: 1000,
  HEIGHT: 600,
  CENTER_X: 500,
  LOS_SCREEN_Y: 360, // Fixed 60% depth anchor for Line of Scrimmage
} as const;

// === FIELD GEOMETRY (YARDS) ===
export const FIELD = {
  WIDTH_YARDS: 53.33,         // Standard high school/college/pro width
  VISIBLE_DEPTH_YARDS: 32,    // Viewable yardage window in the viewport
  HASH_HS: 17.78,             // High School: 53'4" from sideline
  HASH_NCAA: 20.0,            // NCAA: 60' from sideline
  HASH_NFL: 23.58,            // NFL: 70'9" from sideline
  NUMBERS_OFFSET: 9,          // Yards from sideline to top of numbers
} as const;

// === CONVERSION FACTORS ===
// Pixels per yard is derived from the canonical canvas size and standard field width
export const PIXELS_PER_YARD_X = CANVAS.WIDTH / FIELD.WIDTH_YARDS; // ~18.75 px/yd
export const PIXELS_PER_YARD_Y = CANVAS.HEIGHT / FIELD.VISIBLE_DEPTH_YARDS; // ~18.75 px/yd

/**
 * Projects Tactical Yards to Canvas Pixels.
 * @param fieldX Horizontal yards from center (negative = left, positive = right, 0 = ball)
 * @param fieldY Vertical yards from LOS (negative = downfield, positive = backfield, 0 = LOS)
 */
export function fieldToScreen(fieldX: number, fieldY: number) {
  return {
    x: CANVAS.CENTER_X + (fieldX * PIXELS_PER_YARD_X),
    y: CANVAS.LOS_SCREEN_Y + (fieldY * PIXELS_PER_YARD_Y),
  };
}

/**
 * Projects Canvas Pixels back to Tactical Yards.
 * @param screenX Canvas horizontal pixel coordinate
 * @param screenY Canvas vertical pixel coordinate
 */
export function screenToField(screenX: number, screenY: number) {
  return {
    fieldX: (screenX - CANVAS.CENTER_X) / PIXELS_PER_YARD_X,
    fieldY: (screenY - CANVAS.LOS_SCREEN_Y) / PIXELS_PER_YARD_Y,
  };
}

/**
 * Bounds checking for tactical movement to keep elements within logical field play.
 */
export function clampToField(fieldX: number, fieldY: number) {
  const halfWidth = FIELD.WIDTH_YARDS / 2;
  return {
    fieldX: Math.max(-halfWidth, Math.min(halfWidth, fieldX)),
    fieldY: Math.max(-25, Math.min(10, fieldY)), // Limits: 25 yards downfield to 10 yards backfield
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