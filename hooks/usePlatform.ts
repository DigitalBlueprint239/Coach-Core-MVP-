import { useMemo } from 'react';

export interface PlatformInfo {
  isMac: boolean;
  isWindows: boolean;
  modKey: string;
  modSymbol: string;
  shiftSymbol: string;
  deleteSymbol: string;
}

export function usePlatform(): PlatformInfo {
  return useMemo(() => {
    const platform = typeof navigator !== 'undefined' ? navigator.platform : '';
    const isMac = platform.toUpperCase().indexOf('MAC') >= 0;
    const isWindows = platform.toUpperCase().indexOf('WIN') >= 0;

    return {
      isMac,
      isWindows,
      modKey: isMac ? 'metaKey' : 'ctrlKey',
      modSymbol: isMac ? '⌘' : 'Ctrl',
      shiftSymbol: '⇧',
      deleteSymbol: isMac ? '⌫' : 'Del',
    };
  }, []);
}

export const IS_MAC = typeof navigator !== 'undefined' && navigator.platform.toUpperCase().indexOf('MAC') >= 0;
export const MOD_KEY = IS_MAC ? 'metaKey' : 'ctrlKey';
export const MOD_SYMBOL = IS_MAC ? '⌘' : 'Ctrl';
export const SHIFT_SYMBOL = '⇧';
export const DELETE_SYMBOL = IS_MAC ? '⌫' : 'Del';