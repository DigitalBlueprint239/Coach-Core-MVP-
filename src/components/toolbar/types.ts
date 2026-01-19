
import React from 'react';

/**
 * Tool identifier type.
 * Each tool represents a distinct interaction mode on the canvas.
 */
export type ToolId = 
  | 'select'   // Default pointer/selection mode
  | 'route'    // Draw receiver routes
  | 'block'    // Draw blocking assignments
  | 'motion'   // Draw pre-snap motion paths
  | 'text'     // Add text annotations
  | 'eraser';  // Remove elements

/**
 * Tool definition with metadata for UI rendering.
 */
export interface ToolDefinition {
  /** Unique identifier */
  id: ToolId;
  /** Display label */
  label: string;
  /** Keyboard shortcut (single key) */
  shortcut: string;
  /** Icon component reference */
  icon: React.ComponentType<IconProps>;
  /** Optional tooltip description */
  description?: string;
}

/**
 * Icon component props interface.
 * All icons must accept these props for consistency.
 */
export interface IconProps {
  /** Icon size in pixels. Default: 20 */
  size?: number;
  /** Additional CSS classes */
  className?: string;
  /** Accessibility label override */
  'aria-label'?: string;
}

/**
 * Props for the main BottomToolbar component.
 */
export interface BottomToolbarProps {
  /** Currently active tool */
  activeTool: ToolId;
  /** Callback when tool selection changes */
  onToolChange: (tool: ToolId) => void;
  /** Undo action callback */
  onUndo: () => void;
  /** Redo action callback */
  onRedo: () => void;
  /** Whether undo action is available */
  canUndo: boolean;
  /** Whether redo action is available */
  canRedo: boolean;
  /** Current zoom level (0.25 to 3.0) */
  zoom: number;
  /** Zoom in callback */
  onZoomIn: () => void;
  /** Zoom out callback */
  onZoomOut: () => void;
  /** Reset zoom to fit callback */
  onZoomFit: () => void;
  /** Optional: Hide labels on buttons */
  compact?: boolean;
  /** Optional: Disable all interactions */
  disabled?: boolean;
}

/**
 * Props for individual toolbar buttons.
 */
export interface ToolbarButtonProps {
  /** Icon element to render */
  icon: React.ReactNode;
  /** Button label text */
  label: string;
  /** Keyboard shortcut for tooltip */
  shortcut?: string;
  /** Whether button is currently active/pressed */
  isActive?: boolean;
  /** Whether button is disabled */
  disabled?: boolean;
  /** Button style variant */
  variant?: 'default' | 'primary' | 'icon-only';
  /** Click handler */
  onClick: () => void;
  /** Optional test ID for automation */
  testId?: string;
}

/**
 * Props for zoom control widget.
 */
export interface ZoomControlProps {
  /** Current zoom level (0.25 to 3.0) */
  zoom: number;
  /** Zoom in callback */
  onZoomIn: () => void;
  /** Zoom out callback */
  onZoomOut: () => void;
  /** Reset zoom callback */
  onZoomFit: () => void;
  /** Minimum zoom level. Default: 0.25 */
  minZoom?: number;
  /** Maximum zoom level. Default: 3.0 */
  maxZoom?: number;
}
