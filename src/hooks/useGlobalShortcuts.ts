import { useEffect } from 'react';

type ShortcutHandlers = {
  onUndo: () => void;
  onRedo: () => void;
};

export const useGlobalShortcuts = ({ onUndo, onRedo }: ShortcutHandlers) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Cmd+Z (Mac) or Ctrl+Z (Windows)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          onRedo();
        } else {
          onUndo();
        }
        e.preventDefault();
      } 
      // Check for Cmd+Y (Windows Redo standard)
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        onRedo();
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onUndo, onRedo]);
};