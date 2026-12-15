"use client";

// Filter out React 19 false-positive development warning for inline SSR theme scripts
if (typeof window !== "undefined") {
  const originalError = console.error;
  console.error = (...args) => {
    if (typeof args[0] === "string" && args[0].includes("Encountered a script tag")) {
      return;
    }
    originalError.apply(console, args);
  };
}

export default function ThemeScriptFilter() {
  return null;
}
