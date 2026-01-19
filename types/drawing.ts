import { Position } from './index';

export interface DrawingState {
  isDrawing: boolean;
  startPosition: Position | null;
  rawPoints: Position[];           // All captured points (high frequency)
  simplifiedPoints: Position[];    // After Douglas-Peucker simplification
  smoothedPoints: Position[];      // After Catmull-Rom interpolation
}

export interface DrawingConfig {
  // Sampling
  minPointDistance: number;        // Min pixels between captured points (default: 5)
  throttleMs: number;              // Max capture rate in ms (default: 16 = 60fps)
  
  // Simplification (Douglas-Peucker)
  simplificationTolerance: number; // Epsilon for point reduction (default: 3)
  
  // Smoothing (Catmull-Rom)
  smoothingTension: number;        // 0-1, higher = tighter curves (default: 0.5)
  smoothingSegments: number;       // Points per curve segment (default: 10)
  
  // Visual
  drawingStrokeWidth: number;      // Width during drawing (default: 2)
  finalStrokeWidth: number;        // Width after completion (default: 3)
  drawingOpacity: number;          // Opacity during drawing (default: 0.6)
}