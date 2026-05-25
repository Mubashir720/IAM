// ─── Premium Design System ────────────────────────────────────────────────────
// Production-grade "I Am" — luxury wellness aesthetic

export const COLORS = {
  // Backgrounds — warm parchment
  bg:        '#FAF7F2',
  bgDeep:    '#F2EDE4',
  bgCard:    '#FFFFFF',
  bgMuted:   '#F5F0E8',

  // Surfaces
  surface:    'rgba(255,255,255,0.90)',
  surfaceDim: 'rgba(139,110,89,0.07)',

  // Text — warm ink
  textPrimary:   '#1C1108',
  textSecondary: '#6B5240',
  textTertiary:  '#A8917E',
  textOnDark:    '#FAF7F2',
  textGold:      '#C9965A',

  // Accent — deep cognac & warm gold
  accent:       '#8B4513',
  accentGold:   '#C9965A',
  accentLight:  'rgba(139,69,19,0.09)',
  accentBorder: 'rgba(139,69,19,0.22)',

  // Mood palette — each feels like a luxury spa
  calm: {
    bg:     ['#0D1B2A','#16293D','#0A1520'] as string[],
    card:   'rgba(255,255,255,0.07)',
    accent: '#87BED4',
    text:   'rgba(195,225,245,0.95)',
    glow:   'rgba(135,190,212,0.18)',
    name:   'Serene Blue',
  },
  motivated: {
    bg:     ['#1A0D2E','#2D1555','#130920'] as string[],
    card:   'rgba(255,255,255,0.07)',
    accent: '#B490F5',
    text:   'rgba(220,195,255,0.95)',
    glow:   'rgba(180,144,245,0.18)',
    name:   'Royal Violet',
  },
  grateful: {
    bg:     ['#0C2218','#163D27','#091A12'] as string[],
    card:   'rgba(255,255,255,0.07)',
    accent: '#6EC990',
    text:   'rgba(175,235,200,0.95)',
    glow:   'rgba(110,201,144,0.18)',
    name:   'Jade Forest',
  },
  healing: {
    bg:     ['#1E150C','#332212','#160E07'] as string[],
    card:   'rgba(255,255,255,0.07)',
    accent: '#D4A055',
    text:   'rgba(240,215,170,0.95)',
    glow:   'rgba(212,160,85,0.18)',
    name:   'Warm Amber',
  },
  confident: {
    bg:     ['#200808','#3D1010','#160505'] as string[],
    card:   'rgba(255,255,255,0.07)',
    accent: '#E07070',
    text:   'rgba(255,200,200,0.95)',
    glow:   'rgba(224,112,112,0.18)',
    name:   'Crimson Fire',
  },
  hopeful: {
    bg:     ['#141008','#231B0E','#0E0C06'] as string[],
    card:   'rgba(255,255,255,0.07)',
    accent: '#D4AC30',
    text:   'rgba(248,235,170,0.95)',
    glow:   'rgba(212,172,48,0.18)',
    name:   'Golden Dawn',
  },

  // UI chrome
  border:     'rgba(139,110,89,0.13)',
  borderDark: 'rgba(139,110,89,0.28)',
  shadow:     'rgba(28,17,8,0.10)',
  white:      '#FFFFFF',
  heart:      '#D4687A',
  star:       '#E8B840',
  success:    '#4DA875',
  divider:    'rgba(139,110,89,0.10)',
} as const;

export const FONTS = {
  // Display — elegant Italian serif
  display:        'PlayfairDisplay_700Bold',
  displayItalic:  'PlayfairDisplay_400Regular_Italic',
  displayReg:     'PlayfairDisplay_400Regular',
  // Body — refined humanist sans
  body:           'DMSans_400Regular',
  bodyMed:        'DMSans_500Medium',
  bodyBold:       'DMSans_700Bold',
  // Aliases for backward compat
  serif:          'PlayfairDisplay_400Regular',
  serifItalic:    'PlayfairDisplay_400Regular_Italic',
  serifBold:      'PlayfairDisplay_700Bold',
  sans:           'DMSans_400Regular',
  sansMedium:     'DMSans_500Medium',
  sansBold:       'DMSans_700Bold',
} as const;

export const RADIUS = {
  xs:   6,
  sm:   12,
  md:   18,
  lg:   24,
  xl:   32,
  xxl:  40,
  full: 999,
} as const;

export const SHADOW = {
  xs: {
    shadowColor: '#1C1108',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  sm: {
    shadowColor: '#1C1108',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  md: {
    shadowColor: '#1C1108',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.13,
    shadowRadius: 24,
    elevation: 10,
  },
  lg: {
    shadowColor: '#1C1108',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.20,
    shadowRadius: 50,
    elevation: 20,
  },
  glow: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 30,
    elevation: 12,
  }),
} as const;
