import React from 'react';
import { RouteDefinition } from '../../engine/offense/routeDefinitions';
import { getRouteIcon } from './icons/RouteIcons';

interface RouteCardProps {
  route: RouteDefinition;
  isSelected?: boolean;
  isDisabled?: boolean;
  onHover: (route: RouteDefinition | null) => void;
  onClick: (route: RouteDefinition) => void;
}

export const RouteCard: React.FC<RouteCardProps> = ({
  route,
  isSelected = false,
  isDisabled = false,
  onHover,
  onClick
}) => {
  const Icon = getRouteIcon(route.icon);

  const depthColors = {
    short: 'bg-emerald-900/30 border-emerald-500/30',
    medium: 'bg-amber-900/30 border-amber-500/30',
    deep: 'bg-red-900/30 border-red-500/30'
  };

  return (
    <button
      className={`
        relative flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all duration-150
        min-h-[84px] select-none group
        ${depthColors[route.depth]}
        ${isDisabled ? 'opacity-40 cursor-not-allowed' : isSelected ? 'border-cyan-400 ring-2 ring-cyan-400/20' : 'hover:border-cyan-400/50 hover:scale-[1.02] active:scale-[0.98]'}
      `}
      onMouseEnter={() => !isDisabled && onHover(route)}
      onMouseLeave={() => onHover(null)}
      onClick={() => !isDisabled && onClick(route)}
      disabled={isDisabled}
    >
      <span className="absolute top-1 left-1.5 text-[9px] font-mono text-gray-500 font-bold uppercase">
        {route.number}
      </span>
      <Icon size={28} color={route.color} className="mb-1.5 transition-transform group-hover:scale-110" />
      <span className="text-[10px] font-bold text-gray-200 uppercase tracking-wide truncate w-full text-center">
        {route.shortName}
      </span>
      <div 
        className="absolute bottom-1 right-1.5 w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: route.color }}
      />
    </button>
  );
};