import React from 'react';
import { ToolbarButton } from './ToolbarButton';
import { ZoomInIcon, ZoomOutIcon } from '../icons';
import { ZOOM_CONFIG, MOD_KEY_SYMBOL } from '../constants';
import type { ZoomControlProps } from '../types';
import './ZoomControl.css';

/**
 * ZoomControl - Zoom level widget with in/out buttons and percentage display.
 * 
 * Features:
 * - Zoom in/out buttons with keyboard shortcut hints
 * - Click percentage to reset to 100%
 * - Buttons disable at min/max zoom limits
 * - Displays zoom as integer percentage
 * 
 * @example
 * <ZoomControl
 *   zoom={1.5}
 *   onZoomIn={() => setZoom(z => z * 1.2)}
 *   onZoomOut={() => setZoom(z => z / 1.2)}
 *   onZoomFit={() => setZoom(1)}
 * />
 */
export const ZoomControl: React.FC<ZoomControlProps> = ({
  zoom,
  onZoomIn,
  onZoomOut,
  onZoomFit,
  minZoom = ZOOM_CONFIG.min,
  maxZoom = ZOOM_CONFIG.max,
}) => {
  // Calculate display percentage
  const zoomPercent = Math.round(zoom * 100);
  
  // Determine button states
  const canZoomIn = zoom < maxZoom;
  const canZoomOut = zoom > minZoom;

  return (
    <div className="zoom-control" role="group" aria-label="Zoom controls">
      <ToolbarButton
        icon={<ZoomOutIcon size={18} />}
        label="Zoom Out"
        shortcut={`${MOD_KEY_SYMBOL}-`}
        variant="icon-only"
        onClick={onZoomOut}
        disabled={!canZoomOut}
        testId="zoom-out-button"
      />
      
      <button
        type="button"
        className="zoom-control__display"
        onClick={onZoomFit}
        title={`Reset zoom (${MOD_KEY_SYMBOL}0)`}
        aria-label={`Current zoom ${zoomPercent}%. Click to reset.`}
        data-testid="zoom-display"
      >
        {zoomPercent}%
      </button>
      
      <ToolbarButton
        icon={<ZoomInIcon size={18} />}
        label="Zoom In"
        shortcut={`${MOD_KEY_SYMBOL}+`}
        variant="icon-only"
        onClick={onZoomIn}
        disabled={!canZoomIn}
        testId="zoom-in-button"
      />
    </div>
  );
};