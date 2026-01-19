// Main component
export { BottomToolbar, default } from './BottomToolbar';

// Sub-components (for advanced use cases)
export { ToolbarButton } from './components/ToolbarButton';
export { ToolGroup } from './components/ToolGroup';
export { ZoomControl } from './components/ZoomControl';

// Icons (for use elsewhere in app)
export * from './icons';

// Types
export type {
  ToolId,
  ToolDefinition,
  ToolbarButtonProps,
  BottomToolbarProps,
  ZoomControlProps,
  IconProps,
} from './types';

// Constants
export { TOOLS, ZOOM_CONFIG, IS_MAC, MOD_KEY_SYMBOL } from './constants';