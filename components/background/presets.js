/**
 * Scene presets per page route per 03_3D_BACKGROUND.md §7 & 06_PRODUCTION_MASTER_PROMPT.md §3.3-B
 */

export const PRESETS = {
  home: {
    id: "home",
    cameraCount: 6,
    layout: [
      { model: "dome", depth: "near", x: 3.4, y: 0.2, z: -1.2, scale: 1.0, beam: true },
      { model: "bullet", depth: "mid", x: -4.6, y: 1.8, z: -3.2, scale: 0.8, beam: true },
      { model: "ptz", depth: "far", x: 5.4, y: -1.5, z: -5.0, scale: 0.65, beam: false },
      { model: "bullet", depth: "far", x: -4.8, y: -2.4, z: -5.8, scale: 0.55, beam: false },
      { model: "dome", depth: "mid", x: 5.8, y: 2.6, z: -4.0, scale: 0.7, beam: false },
      { model: "ptz", depth: "mid", x: -5.6, y: 0.2, z: -4.2, scale: 0.65, beam: false },
    ],
    particleCount: 50,
    opacity: 0.95,
    parallaxStrength: 1.0,
    fogDensityMultiplier: 1.0,
  },
  services: {
    id: "services",
    cameraCount: 4,
    layout: [
      { model: "dome", depth: "mid", x: -4.8, y: 1.8, z: -3.8, scale: 0.8, beam: false },
      { model: "bullet", depth: "mid", x: 4.8, y: 0.2, z: -3.2, scale: 0.8, beam: true },
      { model: "ptz", depth: "far", x: -4.4, y: -2.0, z: -4.8, scale: 0.65, beam: false },
      { model: "dome", depth: "far", x: 5.2, y: 2.2, z: -5.0, scale: 0.6, beam: false },
    ],
    particleCount: 30,
    opacity: 0.75,
    parallaxStrength: 0.7,
    fogDensityMultiplier: 1.2,
  },
  packages: {
    id: "packages",
    cameraCount: 4,
    layout: [
      { model: "bullet", depth: "mid", x: -4.2, y: 1.8, z: -3.8, scale: 0.7, beam: true },
      { model: "ptz", depth: "far", x: 4.5, y: -1.2, z: -5.0, scale: 0.6, beam: false },
      { model: "dome", depth: "far", x: -3.8, y: -2.0, z: -5.5, scale: 0.55, beam: false },
      { model: "dome", depth: "mid", x: 4.8, y: 2.2, z: -4.2, scale: 0.65, beam: false },
    ],
    particleCount: 15,
    opacity: 0.5,
    parallaxStrength: 0.4,
    fogDensityMultiplier: 1.5,
  },
  booking: {
    id: "booking",
    cameraCount: 3,
    layout: [
      { model: "dome", depth: "far", x: 4.2, y: 2.0, z: -4.8, scale: 0.55, beam: false },
      { model: "bullet", depth: "far", x: -4.2, y: -1.8, z: -5.2, scale: 0.5, beam: false },
      { model: "ptz", depth: "far", x: 4.5, y: -1.8, z: -5.5, scale: 0.5, beam: false },
    ],
    particleCount: 10,
    opacity: 0.4,
    parallaxStrength: 0.3,
    fogDensityMultiplier: 1.8,
  },
  projects: {
    id: "projects",
    cameraCount: 4,
    layout: [
      { model: "bullet", depth: "mid", x: 4.5, y: 1.4, z: -3.5, scale: 0.75, beam: true },
      { model: "ptz", depth: "far", x: -4.5, y: -1.6, z: -5.5, scale: 0.6, beam: false },
      { model: "dome", depth: "far", x: 4.8, y: -2.4, z: -5.8, scale: 0.55, beam: false },
      { model: "dome", depth: "mid", x: -4.2, y: 2.0, z: -4.0, scale: 0.65, beam: false },
    ],
    particleCount: 25,
    opacity: 0.7,
    parallaxStrength: 0.6,
    fogDensityMultiplier: 1.2,
  },
  about: {
    id: "about",
    cameraCount: 4,
    layout: [
      { model: "dome", depth: "mid", x: -4.2, y: 1.2, z: -3.2, scale: 0.8, beam: false },
      { model: "bullet", depth: "mid", x: 4.5, y: -0.6, z: -3.5, scale: 0.75, beam: true },
      { model: "ptz", depth: "far", x: 4.8, y: 2.2, z: -5.2, scale: 0.6, beam: false },
      { model: "bullet", depth: "far", x: -4.4, y: -2.0, z: -5.5, scale: 0.55, beam: false },
    ],
    particleCount: 20,
    opacity: 0.65,
    parallaxStrength: 0.5,
    fogDensityMultiplier: 1.3,
  },
  contact: {
    id: "contact",
    cameraCount: 4,
    layout: [
      { model: "dome", depth: "far", x: 4.5, y: 1.6, z: -5.2, scale: 0.55, beam: false },
      { model: "ptz", depth: "far", x: -4.4, y: -1.8, z: -5.8, scale: 0.5, beam: false },
      { model: "bullet", depth: "far", x: -4.6, y: 1.8, z: -5.8, scale: 0.5, beam: false },
      { model: "dome", depth: "far", x: 4.2, y: -2.0, z: -5.8, scale: 0.5, beam: false },
    ],
    particleCount: 10,
    opacity: 0.4,
    parallaxStrength: 0.3,
    fogDensityMultiplier: 1.8,
  },
  quiet: {
    id: "quiet",
    cameraCount: 1,
    layout: [
      { model: "dome", depth: "far", x: 5.2, y: 1.8, z: -6.8, scale: 0.45, beam: false },
    ],
    particleCount: 5,
    opacity: 0.25,
    parallaxStrength: 0.2,
    fogDensityMultiplier: 2.2,
  },
  notFound: {
    id: "notFound",
    cameraCount: 1,
    layout: [
      { model: "ptz", depth: "mid", x: 0, y: 0.5, z: -3.5, scale: 0.85, beam: true, pointedAway: true },
    ],
    particleCount: 10,
    opacity: 0.6,
    parallaxStrength: 0.4,
    fogDensityMultiplier: 1.4,
  },
};

export function getPresetForRoute(pathname) {
  if (!pathname || pathname === "/") return PRESETS.home;
  if (pathname.startsWith("/services")) return PRESETS.services;
  if (pathname.startsWith("/packages")) return PRESETS.packages;
  if (pathname.startsWith("/booking")) return PRESETS.booking;
  if (pathname.startsWith("/projects") || pathname.startsWith("/clients")) return PRESETS.projects;
  if (pathname.startsWith("/about") || pathname.startsWith("/why-us")) return PRESETS.about;
  if (pathname.startsWith("/contact") || pathname.startsWith("/requests")) return PRESETS.contact;
  if (
    pathname.startsWith("/privacy") ||
    pathname.startsWith("/terms") ||
    pathname.startsWith("/rental-policy") ||
    pathname.startsWith("/service-policy") ||
    pathname.startsWith("/fire-safety-policy") ||
    pathname.startsWith("/verify")
  ) {
    return PRESETS.quiet;
  }
  return PRESETS.home;
}
