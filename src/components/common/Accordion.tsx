import React, { createContext, useContext, useState, useEffect, useRef, ReactNode, useCallback } from 'react';

// --- Types ---

interface AccordionContextType {
  openSections: Set<string>;
  toggleSection: (id: string) => void;
  registerDefaultOpen: (id: string) => void;
}

interface AccordionProps {
  children: ReactNode;
  /** Unique key to persist state in localStorage. If omitted, state is transient. */
  persistKey?: string;
  className?: string;
  /** If false, only one section can be open at a time. Default: true */
  allowMultiple?: boolean;
}

interface AccordionSectionProps {
  title: string;
  /** Optional unique identifier. If omitted, title is kebab-cased used. */
  id?: string;
  /** Lucide-style icon component */
  icon?: React.ComponentType<{ className?: string }>;
  badge?: number | string;
  defaultOpen?: boolean;
  children: ReactNode;
  className?: string;
}

// --- Context ---

const AccordionContext = createContext<AccordionContextType | undefined>(undefined);

// --- Components ---

export const Accordion: React.FC<AccordionProps> = ({
  children,
  persistKey,
  className = '',
  allowMultiple = true,
}) => {
  // Check if we have persisted state to decide whether to honor defaultOpen
  // If persisted state exists, we ignore defaultOpen to respect user's last choice
  const [hasPersistedState] = useState(() => {
    if (persistKey && typeof window !== 'undefined') {
        return !!localStorage.getItem(`cc-accordion-${persistKey}`);
    }
    return false;
  });

  const [openSections, setOpenSections] = useState<Set<string>>(() => {
    if (persistKey && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(`cc-accordion-${persistKey}`);
        if (saved) return new Set(JSON.parse(saved));
      } catch (e) {
        console.warn('Failed to load accordion state', e);
      }
    }
    return new Set();
  });

  const toggleSection = useCallback((id: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (!allowMultiple) next.clear();
        next.add(id);
      }

      if (persistKey && typeof window !== 'undefined') {
        localStorage.setItem(`cc-accordion-${persistKey}`, JSON.stringify(Array.from(next)));
      }
      return next;
    });
  }, [allowMultiple, persistKey]);

  // Registers a section as open by default, but only if we don't have a saved user preference
  const registerDefaultOpen = useCallback((id: string) => {
      if (!hasPersistedState) {
          setOpenSections(prev => {
              const next = new Set(prev);
              next.add(id);
              return next;
          });
      }
  }, [hasPersistedState]);

  return (
    <AccordionContext.Provider value={{ openSections, toggleSection, registerDefaultOpen }}>
      <div className={`flex flex-col gap-px ${className}`}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
};

export const AccordionSection: React.FC<AccordionSectionProps> = ({
  title,
  id,
  icon: Icon,
  badge,
  defaultOpen = false,
  children,
  className = '',
}) => {
  const context = useContext(AccordionContext);
  const contentRef = useRef<HTMLDivElement>(null);
  
  // Use explicit ID or fallback to kebab-case title
  const sectionId = id || title.replace(/\s+/g, '-').toLowerCase();

  // Local state fallback if used without Accordion wrapper (though not recommended)
  const [localOpen, setLocalOpen] = useState(defaultOpen);

  // Determine if open based on Context (preferred) or Local
  const isOpen = context ? context.openSections.has(sectionId) : localOpen;
  
  // Handle "Default Open" logic for context on mount
  useEffect(() => {
    if (defaultOpen && context) {
        context.registerDefaultOpen(sectionId);
    }
  }, []);

  const handleToggle = () => {
    if (context) {
      context.toggleSection(sectionId);
    } else {
      setLocalOpen(!localOpen);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleToggle();
    }
  };

  return (
    <div className={`bg-white/[0.02] border-b border-white/[0.05] last:border-0 ${className}`}>
      <button
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        className="w-full flex items-center justify-between px-4 py-3 text-left transition-colors duration-200 hover:bg-white/[0.05] focus:outline-none focus:bg-white/[0.08]"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3">
          {Icon && (
            <Icon className="w-4 h-4 text-gray-400" />
          )}
          <span className="text-[13px] font-semibold text-[#e0e0e0] tracking-wide">
            {title}
          </span>
          {badge !== undefined && (
            <span className="ml-2 px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-500/15 text-blue-400">
              {badge}
            </span>
          )}
        </div>

        {/* Chevron */}
        <svg
          className={`w-4 h-4 text-[#606060] transition-transform duration-250 ease-out ${
            isOpen ? 'rotate-180' : 'rotate-0'
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <div
        ref={contentRef}
        className="overflow-hidden transition-[height,opacity] duration-300 ease-in-out"
        style={{
          // Fix: Ensure we don't output "autopx" if scrollHeight isn't available yet
          height: isOpen 
            ? (contentRef.current ? `${contentRef.current.scrollHeight}px` : 'auto') 
            : '0px',
          opacity: isOpen ? 1 : 0.5,
        }}
        aria-hidden={!isOpen}
      >
        <div className="pb-3">
          {children}
        </div>
      </div>
    </div>
  );
};