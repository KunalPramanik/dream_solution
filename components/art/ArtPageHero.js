import React from "react";
import Link from "next/link";

const ArrowIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export function ArtPageHero({
  index = "01",
  kicker,
  title,
  lede,
  actions = [],
  variant = "editorial",
  visual,
  className = "",
  centered = false,
}) {
  return (
    <header
      className={`art-page-hero art-page-hero--${variant}${centered ? " art-page-hero--centered" : ""} ${className}`}
    >
      <div className="art-page-hero-inner">
        <div className="art-page-hero-copy">
          <div className="art-page-hero-kicker">
            <span className="art-index">{index}</span>
            {kicker}
          </div>
          <h1>{title}</h1>
          {lede && <p className="art-page-hero-lede">{lede}</p>}
          {actions.length > 0 && (
            <div className="art-page-hero-actions">
              {actions.map((action, i) => (
                <Link
                  key={`${action.href}-${i}`}
                  href={action.href}
                  className={action.primary ? "ds-btn-signal art-btn-lg" : "ds-btn-glass art-btn-lg"}
                >
                  {action.label} {action.arrow !== false && <ArrowIcon />}
                </Link>
              ))}
            </div>
          )}
        </div>
        {visual && <div className="art-page-hero-visual">{visual}</div>}
      </div>
    </header>
  );
}

export function EditorialVisual({ eyebrow, headline, facts = [] }) {
  return (
    <div className="art-hero-visual--editorial">
      <div className="art-editorial-mark">
        <span>{headline}</span>
        <span>{eyebrow}</span>
      </div>
      {facts.length > 0 && (
        <ul className="art-fact-list">
          {facts.map((fact) => (
            <li key={fact.label}>
              <span>{fact.label}</span>
              <b>{fact.value}</b>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function WorkflowVisual({ steps = [] }) {
  return (
    <div className="art-hero-visual--workflow">
      {steps.map((step, i) => (
        <div className="art-step-card" key={`${step.title}-${i}`}>
          <b>{String(i + 1).padStart(2, "0")}</b>
          <div>
            <strong>{step.title}</strong>
            {step.detail && <span>{step.detail}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

export function CoverageVisual({ zones = [] }) {
  return (
    <div className="art-hero-visual--coverage">
      {zones.map((zone, i) => (
        <div className="art-zone-tile" key={`${zone.title}-${i}`}>
          <b>{String(i + 1).padStart(2, "0")}</b>
          <strong>{zone.title}</strong>
          <span>{zone.detail}</span>
        </div>
      ))}
    </div>
  );
}

export function VideoVisual({ labels = ["01", "02", "03", "04"] }) {
  return (
    <div className="art-hero-visual--video">
      {labels.map((label) => (
        <div className="art-video-tile" key={label}>
          <b>
            <i />
            CAM {label}
          </b>
        </div>
      ))}
    </div>
  );
}

export function CatalogVisual({ name, specs = [] }) {
  return (
    <div className="art-hero-visual--catalog">
      <div className="art-lens-art" aria-label={`${name} optical lens illustration`} />
      <div className="art-spec-stack">
        {specs.map((spec) => (
          <div key={spec.label}>
            <span>{spec.label}</span>
            <b>{spec.value}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatsVisual({ stats = [] }) {
  return (
    <div className="art-hero-visual--stats">
      {stats.map((stat) => (
        <div className="art-stat-tile" key={stat.label}>
          <strong>{stat.value}</strong>
          <span>{stat.label}</span>
        </div>
      ))}
    </div>
  );
}

export function DocumentVisual({ label = "DOCUMENT", notice = "Owner-reviewed public record" }) {
  return (
    <div className="art-hero-visual--document">
      <div className="art-doc-badge">
        <i />
        {label}
      </div>
      <div className="art-fact-list">
        <li>
          <span>Format</span>
          <b>Public document</b>
        </li>
        <li>
          <span>Status</span>
          <b>{notice}</b>
        </li>
        <li>
          <span>Navigation</span>
          <b>Printable content</b>
        </li>
      </div>
    </div>
  );
}

export function VerifyVisual() {
  return (
    <div className="art-hero-visual--verify">
      <div className="art-verify-ring">
        <svg
          width="44"
          height="44"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M12 3l7 3v5c0 4.6-2.8 8.2-7 10-4.2-1.8-7-5.4-7-10V6l7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      </div>
    </div>
  );
}
