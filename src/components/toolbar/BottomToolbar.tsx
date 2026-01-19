import React from 'react';
import { ToolbarButton } from './components/ToolbarButton';
import { ToolGroup } from './components/ToolGroup';
import { ZoomControl } from './components/ZoomControl';
import { UndoIcon, RedoIcon } from './icons';
import { MOD_KEY_SYMBOL, SHIFT_SYMBOL } from './constants';
import type { BottomToolbarProps } from './types';
import './BottomToolbar.css';

/**
 * BottomToolbar - Primary toolbar component for the canvas editor.
 * 
 * Layout: [Undo/Redo] ------- [Tools] ------- [Zoom]
 * 
 * Design follows Figma UI3 pattern:
 * - Fixed to bottom of canvas area
 * - Primary tools centered for visual balance
 * - Secondary controls (undo/redo, zoom) at edges
 * - Responsive: collapses to tools-only on mobile
 * 
 * @example
 * <BottomToolbar
 *   activeTool={activeTool}
 *   onToolChange={setActiveTool}
 *   onUndo={handleUndo}
 *   onRedo={handleRedo}
 *   canUndo={history.length > 0}
 *   canRedo={future.length > 0}
 *   zoom={zoom}
 *   onZoomIn={handleZoomIn}
 *   onZoomOut={handleZoomOut}
 *   onZoomFit={handleZoomFit}
 * />
 */
export const BottomToolbar: React.FC<BottomToolbarProps> = ({
  activeTool,
  onToolChange,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  zoom,
  onZoomIn,
  onZoomOut,
  onZoomFit,
  disabled = false,
}) => {
  return (
    <div 
      className="bottom-toolbar" 
      role="toolbar" 
      aria-label="Editor toolbar"
    >
      {/* Left Section: History Controls */}
      <div className="bottom-toolbar__section bottom-toolbar__section--left">
        <ToolbarButton
          icon={<UndoIcon size={18} />}
          label="Undo"
          shortcut={`${MOD_KEY_SYMBOL}Z`}
          variant="icon-only"
          onClick={onUndo}
          disabled={!canUndo || disabled}
          testId="undo-button"
        />
        <ToolbarButton
          icon={<RedoIcon size={18} />}
          label="Redo"
          shortcut={`${MOD_KEY_SYMBOL}${SHIFT_SYMBOL}Z`}
          variant="icon-only"
          onClick={onRedo}
          disabled={!canRedo || disabled}
          testId="redo-button"
        />
      </div>

      {/* Center Section: Primary Tools */}
      <div className="bottom-toolbar__section bottom-toolbar__section--center">
        <ToolGroup
          activeTool={activeTool}
          onToolChange={onToolChange}
          disabled={disabled}
        />
      </div>

      {/* Right Section: Zoom Controls */}
      <div className="bottom-toolbar__section bottom-toolbar__section--right">
        <ZoomControl
          zoom={zoom}
          onZoomIn={onZoomIn}
          onZoomOut={onZoomOut}
          onZoomFit={onZoomFit}
        />
      </div>
    </div>
  );
};

export default BottomToolbar;