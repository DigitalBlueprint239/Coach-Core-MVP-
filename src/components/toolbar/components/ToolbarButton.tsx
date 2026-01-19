import React, { forwardRef } from 'react';
import type { ToolbarButtonProps } from '../types';
import './ToolbarButton.css';

/**
 * ToolbarButton - Atomic button component for toolbar actions.
 * 
 * Features:
 * - Supports icon + label or icon-only variants
 * - Active state for tool selection
 * - Disabled state with visual feedback
 * - Keyboard accessible with visible focus
 * - Touch-friendly sizing on coarse pointer devices
 * 
 * @example
 * <ToolbarButton
 *   icon={<SelectIcon />}
 *   label="Select"
 *   shortcut="V"
 *   isActive={activeTool === 'select'}
 *   onClick={() => setTool('select')}
 * />
 */
export const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  (
    {
      icon,
      label,
      shortcut,
      isActive = false,
      disabled = false,
      variant = 'default',
      onClick,
      testId,
    },
    ref
  ) => {
    // Construct tooltip text
    const tooltipText = shortcut ? `${label} (${shortcut})` : label;

    // Construct CSS classes
    const classNames = [
      'toolbar-button',
      `toolbar-button--${variant}`,
      isActive && 'toolbar-button--active',
      disabled && 'toolbar-button--disabled',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <button
        ref={ref}
        type="button"
        className={classNames}
        onClick={onClick}
        disabled={disabled}
        title={tooltipText}
        aria-label={label}
        aria-pressed={isActive}
        data-testid={testId}
      >
        <span className="toolbar-button__icon" aria-hidden="true">
          {icon}
        </span>
        {variant !== 'icon-only' && (
          <span className="toolbar-button__label">{label}</span>
        )}
      </button>
    );
  }
);

ToolbarButton.displayName = 'ToolbarButton';