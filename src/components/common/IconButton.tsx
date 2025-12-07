import React from 'react';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  tooltip?: string;
}

export const IconButton: React.FC<IconButtonProps> = ({ 
  children, 
  active = false, 
  tooltip,
  className = '', 
  ...props 
}) => {
  return (
    <button 
      title={tooltip}
      className={`
        w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200
        ${active
          ? 'bg-[var(--cc-brand-primary)] text-[var(--cc-surface-1)] shadow-lg shadow-cyan-500/20'
          : 'text-[var(--cc-text-secondary)] hover:bg-white/10 hover:text-white'
        }
        disabled:opacity-40 disabled:hover:bg-transparent disabled:cursor-not-allowed
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
};
