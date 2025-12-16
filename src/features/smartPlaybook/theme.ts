export const THEME = {
  colors: {
    background: '#0F1419',
    surface1: '#16202E',
    surface2: '#1F2937',
    surface3: '#374151',
    
    primary: '#0EA5E9',
    primaryLight: '#06B6D4',
    primaryDark: '#0284C7',
    
    text: {
      primary: '#FFFFFF',
      secondary: '#D1D5DB',
      tertiary: '#9CA3AF',
    },
    
    positions: {
      QB: '#8B5CF6',
      RB: '#06B6D4',
      FB: '#06B6D4',
      WR: '#0EA5E9',
      TE: '#0EA5E9',
      OL: '#10B981',
      DL: '#EF4444',
      LB: '#F59E0B',
      DB: '#06D9FF',
    },
    
    field: {
      grass: '#2D5016',
      grassLight: '#3A6320',
      lines: 'rgba(255, 255, 255, 0.4)',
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