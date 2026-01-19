import React from 'react';
import type { IconProps } from '../types';

/**
 * Base SVG wrapper with consistent defaults.
 * All icons inherit from this for visual consistency.
 */
const IconBase: React.FC<IconProps & { children: React.ReactNode }> = ({
  size = 20,
  className = '',
  children,
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    {...props}
  >
    {children}
  </svg>
);

/**
 * Select/Cursor tool icon.
 * Visual: Arrow cursor pointing upper-left.
 */
export const SelectIcon: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
    <path d="M13 13l6 6" />
  </IconBase>
);

/**
 * Route drawing tool icon.
 * Visual: Pen/bezier curve tool.
 */
export const RouteIcon: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M12 19l7-7 3 3-7 7-3-3z" />
    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    <path d="M2 2l7.586 7.586" />
    <circle cx="11" cy="11" r="2" />
  </IconBase>
);

/**
 * Block assignment tool icon.
 * Visual: Grid/shield representing blocking scheme.
 */
export const BlockIcon: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <line x1="9" y1="3" x2="9" y2="21" />
    <line x1="15" y1="3" x2="15" y2="21" />
    <line x1="3" y1="9" x2="21" y2="9" />
    <line x1="3" y1="15" x2="21" y2="15" />
  </IconBase>
);

/**
 * Motion path tool icon.
 * Visual: Horizontal arrow indicating movement.
 */
export const MotionIcon: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M5 12h14" />
    <path d="M12 5l7 7-7 7" />
  </IconBase>
);

/**
 * Text annotation tool icon.
 * Visual: Text cursor/type tool.
 */
export const TextIcon: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <polyline points="4 7 4 4 20 4 20 7" />
    <line x1="9" y1="20" x2="15" y2="20" />
    <line x1="12" y1="4" x2="12" y2="20" />
  </IconBase>
);

/**
 * Eraser tool icon.
 * Visual: Typical eraser shape.
 */
export const EraserIcon: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M20 20H7L3 16C2.5 15.5 2.5 14.5 3 14L14 3C14.5 2.5 15.5 2.5 16 3L21 8C21.5 8.5 21.5 9.5 21 10L10 21" />
    <path d="M6 11L13 18" />
  </IconBase>
);

/**
 * Undo action icon.
 * Visual: Counter-clockwise arrow.
 */
export const UndoIcon: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M3 7v6h6" />
    <path d="M21 17a9 9 0 00-9-9 9 9 0 00-6 2.3L3 13" />
  </IconBase>
);

/**
 * Redo action icon.
 * Visual: Clockwise arrow.
 */
export const RedoIcon: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M21 7v6h-6" />
    <path d="M3 17a9 9 0 019-9 9 9 0 016 2.3l3 2.7" />
  </IconBase>
);

/**
 * Zoom in icon.
 * Visual: Magnifying glass with plus.
 */
export const ZoomInIcon: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="11" y1="8" x2="11" y2="14" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </IconBase>
);

/**
 * Zoom out icon.
 * Visual: Magnifying glass with minus.
 */
export const ZoomOutIcon: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </IconBase>
);

/**
 * Zoom fit/reset icon.
 * Visual: Four corners indicating fit-to-frame.
 */
export const ZoomFitIcon: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M8 3H5a2 2 0 00-2 2v3" />
    <path d="M21 8V5a2 2 0 00-2-2h-3" />
    <path d="M3 16v3a2 2 0 002 2h3" />
    <path d="M16 21h3a2 2 0 002-2v-3" />
  </IconBase>
);