import type { ShortcutDefinition, ShortcutGroup } from './types';
import { MOD_SYMBOL, SHIFT_SYMBOL, DELETE_SYMBOL, IS_MAC } from '../../hooks/usePlatform';

export const SHORTCUTS: ShortcutDefinition[] = [
  { id: 'tool-select', label: 'Select Tool', key: 'v', category: 'tools', action: 'TOOL_SELECT' },
  { id: 'tool-route', label: 'Route Tool', key: 'r', category: 'tools', action: 'TOOL_ROUTE' },
  { id: 'tool-block', label: 'Block Tool', key: 'b', category: 'tools', action: 'TOOL_BLOCK' },
  { id: 'tool-motion', label: 'Motion Tool', key: 'm', category: 'tools', action: 'TOOL_MOTION' },
  { id: 'tool-text', label: 'Text Tool', key: 't', category: 'tools', action: 'TOOL_TEXT' },
  { id: 'tool-eraser', label: 'Eraser Tool', key: 'e', category: 'tools', action: 'TOOL_ERASER' },
  { id: 'undo', label: 'Undo', key: 'z', mod: true, category: 'actions', action: 'UNDO' },
  { id: 'redo', label: 'Redo', key: 'z', mod: true, shift: true, category: 'actions', action: 'REDO' },
  { id: 'delete', label: 'Delete', key: 'Backspace', altKeys: ['Delete'], category: 'actions', action: 'DELETE' },
  { id: 'toggle-grid', label: 'Toggle Grid', key: 'g', category: 'view', action: 'TOGGLE_GRID' },
  { id: 'play-pause', label: 'Play / Pause', key: ' ', category: 'view', action: 'PLAY_PAUSE' },
  { id: 'zoom-in', label: 'Zoom In', key: '=', altKeys: ['+'], mod: true, category: 'zoom', action: 'ZOOM_IN' },
  { id: 'zoom-out', label: 'Zoom Out', key: '-', mod: true, category: 'zoom', action: 'ZOOM_OUT' },
  { id: 'zoom-fit', label: 'Fit to Screen', key: '0', mod: true, category: 'zoom', action: 'ZOOM_FIT' },
  { id: 'show-shortcuts', label: 'Show Shortcuts', key: '/', mod: true, category: 'help', action: 'SHOW_SHORTCUTS' },
  { id: 'escape', label: 'Cancel / Deselect', key: 'Escape', category: 'help', action: 'ESCAPE' },
];

export const SHORTCUT_GROUPS: ShortcutGroup[] = [
  { category: 'tools', title: 'Tools', shortcuts: SHORTCUTS.filter(s => s.category === 'tools') },
  { category: 'actions', title: 'Actions', shortcuts: SHORTCUTS.filter(s => s.category === 'actions') },
  { category: 'view', title: 'View', shortcuts: SHORTCUTS.filter(s => s.category === 'view') },
  { category: 'zoom', title: 'Zoom', shortcuts: SHORTCUTS.filter(s => s.category === 'zoom') },
  { category: 'help', title: 'Help', shortcuts: SHORTCUTS.filter(s => s.category === 'help') },
];

export function formatShortcut(shortcut: ShortcutDefinition): string {
  const parts = [];
  if (shortcut.mod) parts.push(MOD_SYMBOL);
  if (shortcut.shift) parts.push(SHIFT_SYMBOL);
  let keyDisplay = shortcut.key.toUpperCase();
  if (shortcut.key === ' ') keyDisplay = 'Space';
  if (shortcut.key === 'Backspace') keyDisplay = DELETE_SYMBOL;
  if (shortcut.key === 'Escape') keyDisplay = 'Esc';
  parts.push(keyDisplay);
  return parts.join('');
}