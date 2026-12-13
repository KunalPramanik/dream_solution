/**
 * "Vault Lens" Design System Tokens
 * Conforms strictly to DESIGN_3D.md §2, §3, §4, §6.
 * Zero hard-coded hex in component files; all referenced through these tokens.
 */

export const COLOR_TOKENS = {
  dark: {
    bg: {
      base: "#101C2C",
      surface: "#18283D",
      raised: "#20334D",
    },
    accent: {
      lens: "#7DA2FF", // Viewfinder Dark Primary
      signal: "#FFB020", // Viewfinder Signal Amber
    },
    state: {
      online: "#4ADE80",
      warn: "#FFB020",
      alert: "#FF8A8E",
      inRepair: "#7DA2FF",
    },
    text: {
      primary: "#EEF2F5",
      muted: "#A9B8C8",
    },
    border: {
      subtle: "rgba(255, 255, 255, 0.10)",
      glass: "rgba(125, 162, 255, 0.25)",
    },
  },
  light: {
    bg: {
      base: "#EEF2F5",
      surface: "#FFFFFF",
      raised: "#E2E8EE",
    },
    accent: {
      lens: "#1F5EFF", // Viewfinder Light Primary
      signal: "#FFB020",
    },
    state: {
      online: "#0F7B3F",
      warn: "#8A5300",
      alert: "#C62F35",
      inRepair: "#1F5EFF",
    },
    text: {
      primary: "#101C2C",
      muted: "#51657A",
    },
    border: {
      subtle: "rgba(16, 28, 44, 0.10)",
      glass: "rgba(31, 94, 255, 0.25)",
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
