export type ShortcutCategory = 'tools' | 'actions' | 'view' | 'zoom' | 'navigation' | 'help';

export interface ShortcutDefinition {
  id: string;
  label: string;
  key: string;
  altKeys?: string[];
  mod?: boolean;
  shift?: boolean;
  category: ShortcutCategory;
  action: string;
}

export interface ShortcutGroup {
  category: ShortcutCategory;
  title: string;
  shortcuts: ShortcutDefinition[];
}

export interface ShortcutHandlers {
  onToolSelect: () => void;
  onToolRoute: () => void;
  onToolBlock: () => void;
  onToolMotion: () => void;
  onToolText: () => void;
  onToolEraser: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onDelete: () => void;
  onToggleGrid: () => void;
  onToggleLabels: () => void;
  onPlayPause: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomFit: () => void;
  onZoomReset: () => void;
  onShowShortcuts: () => void;
  onEscape: () => void;
}