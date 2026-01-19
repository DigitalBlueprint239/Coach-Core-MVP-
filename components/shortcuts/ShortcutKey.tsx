import React from 'react';
import './ShortcutKey.css';

export const ShortcutKey: React.FC<{ keys: string; size?: 'sm' | 'md' | 'lg' }> = ({ keys, size = 'md' }) => {
  return <kbd className={`shortcut-key shortcut-key--${size}`}>{keys}</kbd>;
};