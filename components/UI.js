import React from "react";
import Route3DBanner from "./3d/Route3DBanner.js";

function inferSceneVariant(categoryText) {
  const s = String(categoryText || "").toUpperCase();
  if (s.includes("PACKAGE") || s.includes("ESTIMATOR")) return { variant: "packages", caption: "3D Configuration Prisms" };
  if (s.includes("BOOK") || s.includes("REQUEST")) return { variant: "booking", caption: "3D Viewfinder Gimbal" };
  if (s.includes("SERVICE") || s.includes("CAMERA") || s.includes("FEED")) return { variant: "services", caption: "3D Surveillance Node" };
  return { variant: "about", caption: "3D Architectural Optics" };
}

export const Head = ({
  category,
  title,
  subtitle,
  k, // backward compatibility
  t,
  p,
  sceneVariant,
}) => {
  const displayCategory = category || k;
  const displayTitle = title || t;
  const displaySubtitle = subtitle || p;
  const resolvedScene =
    sceneVariant === false
      ? null
      : typeof sceneVariant === "string"
      ? { variant: sceneVariant, caption: "Interactive 3D Optical Stage" }
      : inferSceneVariant(displayCategory);

  const children = [];
  if (displayCategory) {
    children.push(
      React.createElement(
        "p",
        { key: "cat", className: "ds-kicker", style: { marginBottom: 14 } },
        `DREAM SOLUTIONS / ${displayCategory}`
      )
    );
  }
  children.push(
    React.createElement(
      "h1",
      {
        key: "title",
        style: {
          margin: "0 0 16px",
          fontSize: "clamp(32px, 4.4vw, 56px)",
          fontWeight: 600,
          lineHeight: 1.15,
          textTransform: "none",
          color: "var(--color-text)",
          letterSpacing: "-0.02em",
        },
      },
      displayTitle
    )
  );
  if (displaySubtitle) {
    children.push(
      React.createElement(
        "p",
        {
          key: "sub",
          className: "l",
          style: {
            margin: 0,
            maxWidth: 780,
            fontSize: "clamp(15px, 1.3vw, 18px)",
            lineHeight: 1.5,
            color: "var(--color-text-muted)",
          },
        },
        displaySubtitle
      )
    );
  }

  return React.createElement(
    "header",
    {
      className: "ph",
      style: {
        paddingBottom: 28,
        marginBottom: 32,
        borderBottom: "1px solid var(--color-border-subtle)",
        display: "grid",
        gridTemplateColumns: resolvedScene ? "repeat(auto-fit, minmax(min(100%, 300px), 1fr))" : "1fr",
        gap: "clamp(20px, 3vw, 36px)",
        alignItems: "center",
      },
    },
    [
      React.createElement("div", { key: "copy" }, children),
      resolvedScene
        ? React.createElement(Route3DBanner, {
            key: "scene",
            variant: resolvedScene.variant,
            kicker: `OPTICAL STAGE / ${displayCategory || "SYSTEM"}`,
            caption: resolvedScene.caption,
            height: 170,
          })
        : null,
    ]
  );
};

export const Card = ({
  cameraLabel,
  cam, // backward compatibility
  title,
  t,
  children,
  className = "",
  style = {},
}) => {
  const displayCam = cameraLabel || cam;
  const displayTitle = title || t;

  const elements = [];
  if (displayCam) {
    elements.push(
      React.createElement(
        "p",
        { key: "cam", className: "ds-kicker", style: { marginBottom: 4, display: "flex", alignItems: "center" } },
        React.createElement("span", { key: "dot", className: "ds-rec-dot" }),
        displayCam
      )
    );
  }
  if (displayTitle) {
    elements.push(
      React.createElement(
        "h3",
        {
          key: "title",
          style: {
            margin: "0 0 8px",
            fontSize: 22,
            fontWeight: 600,
            color: "var(--color-text)",
            lineHeight: 1.3,
          },
        },
        displayTitle
      )
    );
  }
  elements.push(
    React.createElement(
      "div",
      { key: "body", style: { flex: "1 1 auto", display: "flex", flexDirection: "column" } },
      children
    )
  );

  return React.createElement(
    "div",
    {
      className: `ds-figma-card ${className}`,
      style: { display: "flex", flexDirection: "column", height: "100%", ...style },
    },
    elements
  );
};

export const F = ({
  label,
  value,
  onChange,
  type = "text",
  options,
  fullWidth,
  placeholder,
  min,
  max,
  disabled,
  readOnly,
  l,
  v,
  s,
  t,
  o,
  full,
  ph,
}) => {
  const displayLabel = label || l;
  const displayValue = value !== undefined ? value : v;
  const handleChange = onChange || s;
  const displayType = type !== "text" ? type : t || "text";
  const displayOptions = options || o;
  const isFull = fullWidth || full;
  const displayPlaceholder = placeholder || ph;

  let inputEl;
  if (displayOptions) {
    inputEl = React.createElement(
      "select",
      {
        value: displayValue,
        onChange: (e) => handleChange && handleChange(e.target.value),
        disabled,
      },
      displayOptions.map((x) =>
        React.createElement("option", { key: x, value: x }, x)
      )
    );
  } else if (displayType === "area") {
    inputEl = React.createElement("textarea", {
      rows: 2,
      value: displayValue,
      onChange: (e) => handleChange && handleChange(e.target.value),
      placeholder: displayPlaceholder,
      disabled,
      readOnly,
    });
  } else {
    inputEl = React.createElement("input", {
      type: displayType,
      value: displayValue,
      onChange: (e) => handleChange && handleChange(e.target.value),
      placeholder: displayPlaceholder,
      min,
      max,
      disabled,
      readOnly,
    });
  }

  return React.createElement(
    "label",
    { className: isFull ? "full" : "" },
    displayLabel,
    inputEl
  );
};

// Consistent clean SVG Line Icons
export const Icons = {
  Phone: (props) =>
    React.createElement(
      "svg",
      {
        width: "18",
        height: "18",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        ...props,
      },
      React.createElement("path", {
        d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",
      })
    ),
  WhatsApp: (props) =>
    React.createElement(
      "svg",
      { width: "18", height: "18", viewBox: "0 0 24 24", fill: "currentColor", ...props },
      React.createElement("path", {
        d: "M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.47 0-2.92-.4-4.18-1.15l-.3-.18-3.11.82.83-3.04-.2-.31a8.21 8.21 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24zm4.51 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.02-1.24-.74-.66-1.25-1.48-1.39-1.73-.15-.25-.02-.39.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.32-.02-.45-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.13.17 1.77 2.7 4.29 3.79.6.26 1.07.42 1.44.53.6.19 1.15.16 1.59.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.11-.23-.17-.48-.3z",
      })
    ),
  Check: (props) =>
    React.createElement(
      "svg",
      {
        width: "16",
        height: "16",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2.5",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        ...props,
      },
      React.createElement("polyline", { points: "20 6 9 17 4 12" })
    ),
  Close: (props) =>
    React.createElement(
      "svg",
      {
        width: "18",
        height: "18",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        ...props,
      },
      React.createElement("line", { x1: "18", y1: "6", x2: "6", y2: "18" }),
      React.createElement("line", { x1: "6", y1: "6", x2: "18", y2: "18" })
    ),
  Search: (props) =>
    React.createElement(
      "svg",
      {
        width: "16",
        height: "16",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        ...props,
      },
      React.createElement("circle", { cx: "11", cy: "11", r: "8" }),
      React.createElement("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })
    ),
  Calendar: (props) =>
    React.createElement(
      "svg",
      {
        width: "16",
        height: "16",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        ...props,
      },
      React.createElement("rect", { x: "3", y: "4", width: "18", height: "18", rx: "2", ry: "2" }),
      React.createElement("line", { x1: "16", y1: "2", x2: "16", y2: "6" }),
      React.createElement("line", { x1: "8", y1: "2", x2: "8", y2: "6" }),
      React.createElement("line", { x1: "3", y1: "10", x2: "21", y2: "10" })
    ),
  Download: (props) =>
    React.createElement(
      "svg",
      {
        width: "16",
        height: "16",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        ...props,
      },
      React.createElement("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }),
      React.createElement("polyline", { points: "7 10 12 15 17 10" }),
      React.createElement("line", { x1: "12", y1: "15", x2: "12", y2: "3" })
    ),
  Shield: (props) =>
    React.createElement(
      "svg",
      {
        width: "16",
        height: "16",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        ...props,
      },
      React.createElement("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" })
    ),
};
