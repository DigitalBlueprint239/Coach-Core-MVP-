import { useEffect } from 'react';
import { SHORTCUTS } from '../components/shortcuts/constants';
import { MOD_KEY } from './usePlatform';
import type { ShortcutHandlers } from '../components/shortcuts/types';

export function useKeyboardShortcuts(handlers: Partial<ShortcutHandlers>, enabled: boolean = true) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const activeElement = document.activeElement;
      if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
        if (event.key !== 'Escape') return;
      }

      const modPressed = event[MOD_KEY as keyof KeyboardEvent] as boolean;
      const keyLower = event.key.toLowerCase();

      const shortcut = SHORTCUTS.find(s => {
        const keyMatches = s.key.toLowerCase() === keyLower || s.altKeys?.some(ak => ak.toLowerCase() === keyLower);
        if (!keyMatches) return false;
        return s.mod ? modPressed : !modPressed;
      });

      if (!shortcut) return;

      const actionMap: Record<string, () => void | undefined> = {
        TOOL_SELECT: handlers.onToolSelect!,
        TOOL_ROUTE: handlers.onToolRoute!,
        TOOL_BLOCK: handlers.onToolBlock!,
        TOOL_MOTION: handlers.onToolMotion!,
        TOOL_TEXT: handlers.onToolText!,
        TOOL_ERASER: handlers.onToolEraser!,
        UNDO: handlers.onUndo!,
        REDO: handlers.onRedo!,
        DELETE: handlers.onDelete!,
        TOGGLE_GRID: handlers.onToggleGrid!,
        PLAY_PAUSE: handlers.onPlayPause!,
        ZOOM_IN: handlers.onZoomIn!,
        ZOOM_OUT: handlers.onZoomOut!,
        ZOOM_FIT: handlers.onZoomFit!,
        SHOW_SHORTCUTS: handlers.onShowShortcuts!,
        ESCAPE: handlers.onEscape!,
      };

      const handler = actionMap[shortcut.action];
      if (handler) {
        event.preventDefault();
        handler();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlers, enabled]);
}