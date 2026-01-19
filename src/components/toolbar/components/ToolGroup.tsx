import React from 'react';
import { ToolbarButton } from './ToolbarButton';
import { TOOLS } from '../constants';
import type { ToolId } from '../types';
import './ToolGroup.css';

interface ToolGroupProps {
  activeTool: ToolId;
  onToolChange: (tool: ToolId) => void;
  disabled?: boolean;
}

/**
 * ToolGroup - Container for primary tool buttons.
 * 
 * Renders tools in a pill-shaped container with consistent spacing.
 * Tools are defined in constants.ts for easy modification.
 */
export const ToolGroup: React.FC<ToolGroupProps> = ({
  activeTool,
  onToolChange,
  disabled = false,
}) => {
  return (
    <div className="tool-group" role="toolbar" aria-label="Drawing tools">
      {TOOLS.map((tool) => (
        <ToolbarButton
          key={tool.id}
          icon={<tool.icon size={20} />}
          label={tool.label}
          shortcut={tool.shortcut}
          isActive={activeTool === tool.id}
          disabled={disabled}
          onClick={() => onToolChange(tool.id)}
          testId={`tool-${tool.id}`}
        />
      ))}
    </div>
  );
};