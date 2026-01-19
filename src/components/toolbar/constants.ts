import type { ToolDefinition } from './types';
import {
  SelectIcon,
  RouteIcon,
  BlockIcon,
  MotionIcon,
  TextIcon,
  EraserIcon,
} from './icons';

/**
 * Primary tool definitions.
 * Order determines display order in toolbar.
 * 
 * Shortcut keys follow unified conventions:
 * - V: Select
 * - R: Route
 * - B: Block
 * - M: Motion
 * - T: Text
 * - E: Eraser
 */
export const TOOLS: ToolDefinition[] = [
  {
    id: 'select',
    label: 'Select',
    shortcut: 'V',
    icon: SelectIcon,
    description: 'Select and move players',
  },
  {
    id: 'route',
    label: 'Route',
    shortcut: 'R',
    icon: RouteIcon,
    description: 'Draw receiver routes',
  },
  {
    id: 'block',
    label: 'Block',
    shortcut: 'B',
    icon: BlockIcon,
    description: 'Draw blocking assignments',
  },
  {
    id: 'motion',
    label: 'Motion',
    shortcut: 'M',
    icon: MotionIcon,
    description: 'Draw pre-snap motion',
  },
  {
    id: 'text',
    label: 'Text',
    shortcut: 'T',
    icon: TextIcon,
    description: 'Add text annotations',
  },
  {
    id: 'eraser',
    label: 'Eraser',
    shortcut: 'E',
    icon: EraserIcon,
    description: 'Remove drawing elements',
  },
];

/**
 * Zoom configuration.
 */
export const ZOOM_CONFIG = {
  min: 0.25,
  max: 3.0,
  default: 1.0,
  step: 1.2, 
} as const;

/**
 * Platform detection for keyboard shortcut display.
 */
export const IS_MAC = typeof navigator !== 'undefined' 
  && navigator.platform.toUpperCase().indexOf('MAC') >= 0;

export const MOD_KEY_SYMBOL = IS_MAC ? '⌘' : 'Ctrl+';
export const SHIFT_SYMBOL = '⇧';