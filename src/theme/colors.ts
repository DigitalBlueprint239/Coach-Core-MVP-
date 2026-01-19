
export const COLORS = {
  // === BACKGROUNDS ===
  bg: {
    primary: '#0D0D0F',      // Main app background (near-black)
    secondary: '#16161A',    // Panels, cards
    tertiary: '#1E1E24',     // Elevated surfaces
    canvas: '#0F1419',       // Field canvas background
  },
  
  // === SURFACES ===
  surface: {
    default: '#202028',      // Cards, buttons
    hover: '#282830',        // Hover state
    active: '#303038',       // Pressed/selected state
    elevated: '#252530',     // Modals, dropdowns
    input: '#1A1A22',        // Input backgrounds
  },
  
  // === BORDERS ===
  border: {
    subtle: 'rgba(255, 255, 255, 0.04)',   // Dividers
    default: 'rgba(255, 255, 255, 0.08)',  // Card borders
    focus: 'rgba(34, 211, 238, 0.5)',      // Focus rings
  },
  
  // === TEXT ===
  text: {
    primary: '#FFFFFF',           // Headlines, important
    secondary: '#A1A1AA',         // Body text
    tertiary: '#71717A',          // Captions, hints
    disabled: '#52525B',          // Disabled states
  },
  
  // === ACCENT (Coach Core Cyan) ===
  accent: {
    primary: '#22D3EE',           // Primary actions
    hover: '#06B6D4',             // Hover state
    muted: 'rgba(34, 211, 238, 0.15)', // Backgrounds
    subtle: 'rgba(34, 211, 238, 0.08)', // Very subtle
  },

  // === FIELD SPECIFIC ===
  field: {
    turfBase: '#0F1419',          // Deep charcoal field
    turfStripe: '#131920',        // Subtly lighter stripe
    lineWhite: 'rgba(255, 255, 255, 0.12)', // Subtle yard lines
    lineOfScrimmage: '#22D3EE',   // Cyan LOS for brand focus
    selection: '#22D3EE',
    selectionGlow: 'rgba(34, 211, 238, 0.3)',
  },

  // === PLAYER COLORS ===
  positions: {
    QB: '#0080FF',
    RB: '#006666',
    // Added missing FB position color to resolve theme access error
    FB: '#006666',
    WR: '#FF8C00',
    TE: '#9933FF',
    OL: '#71717A', 
    DEF: '#DC143C',
  },

  routes: {
    primary: '#22D3EE',
    secondary: '#A855F7',    // Violet for motion
    blocking: '#52525B',
  }
};

/**
 * Gets a color based on player role.
 * Fixes Error: Module '"../../../theme"' has no exported member 'getPositionColor'.
 */
export function getPositionColor(role: string): string {
  const roleKey = role.replace(/[0-9]/g, '');
  return (COLORS.positions as any)[roleKey] || (COLORS.positions as any)[role] || COLORS.accent.primary;
}

export function injectThemeVariables(): void {
  const existingStyle = document.getElementById('coach-core-theme');
  if (existingStyle) existingStyle.remove();

  const CSS_VARS = `
    :root {
      --bg-primary: ${COLORS.bg.primary};
      --bg-secondary: ${COLORS.bg.secondary};
      --surface-default: ${COLORS.surface.default};
      --text-primary: ${COLORS.text.primary};
      --text-secondary: ${COLORS.text.secondary};
      --accent-primary: ${COLORS.accent.primary};
      --border-default: ${COLORS.border.default};
      --field-canvas: ${COLORS.bg.canvas};
    }
  `;

  const style = document.createElement('style');
  style.id = 'coach-core-theme';
  style.textContent = CSS_VARS;
  document.head.appendChild(style);
}
