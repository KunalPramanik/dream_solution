/**
 * "Vault Lens" Design System Tokens
 * Conforms strictly to DESIGN_3D.md §2, §3, §4, §6.
 * Zero hard-coded hex in component files; all referenced through these tokens.
 */

export const COLOR_TOKENS = {
  dark: {
    bg: {
      base: "#0A0E14",
      surface: "#121823",
      raised: "#1A2332",
    },
    accent: {
      lens: "#2EE6D6", // Primary cyan lens glow
      signal: "#6C7BFF", // Secondary signal indigo
    },
    state: {
      online: "#3DDC84",
      warn: "#FFB020",
      alert: "#FF4D5E",
      inRepair: "#38BDF8", // Sky blue for in-repair slab
    },
    text: {
      primary: "#E8EEF7",
      muted: "#8A98AD",
    },
    border: {
      subtle: "rgba(255, 255, 255, 0.08)",
      glass: "rgba(46, 230, 214, 0.25)",
    },
  },
  light: {
    bg: {
      base: "#EEF2F7",
      surface: "#FFFFFF",
      raised: "#F7F9FC",
    },
    accent: {
      lens: "#008276", // Accessible deep surveillance teal (contrast >= 3.0:1)
      signal: "#4A57E0",
    },
    state: {
      online: "#1F9D57",
      warn: "#B46E00", // Accessible amber (contrast >= 3.0:1)
      alert: "#D62839",
      inRepair: "#0284C7",
    },
    text: {
      primary: "#0F1722",
      muted: "#5B6A80",
    },
    border: {
      subtle: "rgba(0, 0, 0, 0.08)",
      glass: "rgba(0, 168, 155, 0.25)",
    },
  },
};

export const TYPOGRAPHY = {
  fontFamilies: {
    display: "'Space Grotesk', -apple-system, sans-serif",
    body: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    data: "'JetBrains Mono', monospace",
    indicFallbackHindi: "'Noto Sans Devanagari', sans-serif",
    indicFallbackBengali: "'Noto Sans Bengali', sans-serif",
  },
  fontWeights: {
    regular: 400,
    medium: 500,
    semiBold: 600,
    bold: 700,
  },
  scale: {
    caption: 12,
    bodySm: 14,
    body: 16,
    subheading: 20,
    headingSm: 24,
    heading: 32,
    display: 44,
  },
};

export const SPACING_GRID = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADIUS = {
  chip: 12,
  card: 20,
  sheet: 28,
};

export const ELEVATION = {
  ambientShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
  keyLightShadow: "0 4px 16px 0 rgba(10, 14, 20, 0.5)",
  innerHighlight: "inset 0 1px 0 0 rgba(255, 255, 255, 0.08)",
  maxTiltDegrees: 6,
  perspectiveDistance: 1000,
};

export const MOTION = {
  durations: {
    micro: 120, // ms
    standard: 240, // ms
    large: 420, // ms
    gateStep: 400, // ms
  },
  curves: {
    default: "cubic-bezier(0.215, 0.61, 0.355, 1)", // easeOutCubic
    spring: {
      stiffness: 180,
      damping: 18,
    },
  },
};
