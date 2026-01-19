import React, { useState, useEffect, useRef } from 'react';
import { ShortcutKey } from './ShortcutKey';
import { SHORTCUT_GROUPS, formatShortcut } from './constants';
import './ShortcutsModal.css';

export const ShortcutsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [search, setSearch] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) setTimeout(() => searchRef.current?.focus(), 50);
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredGroups = SHORTCUT_GROUPS.map(group => ({
    ...group,
    shortcuts: group.shortcuts.filter(s => s.label.toLowerCase().includes(search.toLowerCase()))
  })).filter(g => g.shortcuts.length > 0);

  return (
    <div className="shortcuts-modal-overlay" onClick={onClose}>
      <div className="shortcuts-modal" onClick={e => e.stopPropagation()}>
        <div className="shortcuts-modal__header">
          <h2>Keyboard Shortcuts</h2>
          <button onClick={onClose}>×</button>
        </div>
        <div className="shortcuts-modal__search">
          <input ref={searchRef} type="text" placeholder="Search shortcuts..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="shortcuts-modal__content">
          <div className="shortcuts-modal__grid">
            {filteredGroups.map(group => (
              <div key={group.category} className="shortcuts-modal__group">
                <h3>{group.title}</h3>
                {group.shortcuts.map(s => (
                  <div key={s.id} className="shortcuts-modal__item">
                    <span>{s.label}</span>
                    <ShortcutKey keys={formatShortcut(s)} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};