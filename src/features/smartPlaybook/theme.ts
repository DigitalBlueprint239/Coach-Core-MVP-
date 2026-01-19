
import { COLORS } from '../../theme/colors';

// Adapter to map the Global Design System (src/theme) to the Smart Playbook local theme structure.
// This ensures that changes to the core palette propagate to the Smart Playbook UI.

export const THEME = {
  colors: {
    // Fixed: Property 'primary' does not exist on type 'surface'. Using COLORS.bg.primary instead.
    background: COLORS.bg.primary,
    surface1: COLORS.surface.elevated,
    // Fixed: Property 'secondary' does not exist on type 'surface'. Using COLORS.bg.secondary instead.
    surface2: COLORS.bg.secondary,
    surface3: COLORS.surface.hover,
    
    primary: COLORS.accent.primary,
    // Fixed: Property 'primaryHover' does not exist on type 'accent'. Using COLORS.accent.hover instead.
    primaryLight: COLORS.accent.hover,
    primaryDark: '#2563eb',
    
    text: {
      primary: COLORS.text.primary,
      secondary: COLORS.text.secondary,
      // Fixed: Property 'muted' does not exist on type 'text'. Using COLORS.text.tertiary instead.
      tertiary: COLORS.text.tertiary,
    },
    
    // Map directly to Color-Blind Safe Palette
    positions: {
      QB: COLORS.positions.QB,
      RB: COLORS.positions.RB,
      // Fixed: FB property access now works as it was added to COLORS.positions.
      FB: COLORS.positions.FB,
      WR: COLORS.positions.WR,
      TE: COLORS.positions.TE,
      OL: COLORS.positions.OL,
      DL: COLORS.positions.DEF,
      LB: COLORS.positions.DEF,
      DB: COLORS.positions.DEF,
    },
    
    field: {
      grass: COLORS.field.turfBase,
      grassLight: COLORS.field.turfStripe,
      lines: COLORS.field.lineWhite,
    }
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  field: {
    widthYards: 53.33,
    heightYards: 120, // Full field including endzones (10 + 100 + 10)
    aspectRatio: 16 / 9,
  },
  
  zIndex: {
    field: 0,
    players: 10,
    routes: 20,
    ui: 100,
  }
};
