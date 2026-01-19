import React from 'react';
import { RouteDepth } from '../../engine/offense/routeDefinitions';

type FilterOption = 'all' | RouteDepth;

interface RouteFiltersProps {
  activeFilter: FilterOption;
  onFilterChange: (filter: FilterOption) => void;
}

const FILTERS: { id: FilterOption; label: string; color: string }[] = [
  { id: 'all', label: 'All', color: 'bg-gray-700' },
  { id: 'short', label: 'Short', color: 'bg-emerald-600' },
  { id: 'medium', label: 'Med', color: 'bg-amber-600' },
  { id: 'deep', label: 'Deep', color: 'bg-red-600' }
];

export const RouteFilters: React.FC<RouteFiltersProps> = ({ activeFilter, onFilterChange }) => (
  <div className="flex gap-1 p-1 bg-gray-900/50 rounded-lg border border-gray-800">
    {FILTERS.map(f => (
      <button
        key={f.id}
        onClick={() => onFilterChange(f.id)}
        className={`
          flex-1 py-1 text-[10px] font-bold uppercase tracking-wider rounded transition-all
          ${activeFilter === f.id ? `${f.color} text-white shadow-sm` : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'}
        `}
      >
        {f.label}
      </button>
    ))}
  </div>
);
