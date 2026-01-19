import type { TabDefinition } from './types';

export const INSPECTOR_TABS: TabDefinition[] = [
  {
    id: 'design',
    label: 'Design',
    description: 'Player and formation properties',
  },
  {
    id: 'animation',
    label: 'Animation',
    description: 'Timing and playback settings',
  },
  {
    id: 'advanced',
    label: 'Advanced',
    description: 'Export, preferences, and more',
  },
];

export const DEFAULT_COLLAPSED_SECTIONS: Record<string, boolean> = {
  player: false,
  position: false,
  route: true,
  formation: false,
  fieldSettings: true,
  timing: false,
  playback: false,
  export: true,
  preferences: true,
};

export const POSITION_OPTIONS = [
  { value: 'QB', label: 'QB - Quarterback' },
  { value: 'RB', label: 'RB - Running Back' },
  { value: 'FB', label: 'FB - Fullback' },
  { value: 'WR', label: 'WR - Wide Receiver' },
  { value: 'TE', label: 'TE - Tight End' },
  { value: 'X', label: 'X - Split End' },
  { value: 'Z', label: 'Z - Flanker' },
  { value: 'Y', label: 'Y - Slot/TE' },
  { value: 'H', label: 'H - H-Back' },
  { value: 'C', label: 'C - Center' },
  { value: 'LG', label: 'LG - Left Guard' },
  { value: 'RG', label: 'RG - Right Guard' },
  { value: 'LT', label: 'LT - Left Tackle' },
  { value: 'RT', label: 'RT - Right Tackle' },
];

export const LOS_OPTIONS = Array.from({ length: 19 }, (_, i) => {
  const yards = [5, 10, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95][i] || 50;
  let label = `Own ${yards}`;
  if (yards === 50) label = 'Midfield';
  if (yards > 50) label = `Opp ${100 - yards}`;
  return { value: yards, label };
});