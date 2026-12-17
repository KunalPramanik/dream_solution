"use client";
import React from "react";
import Link from "next/link";
import { useTranslation } from "../../lib/i18n";

export default function HomeHeroCopy() {
  const { t } = useTranslation();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "flex-start" }}>
      <p className="ds-kicker">{t("home.heroKicker")}</p>

      <h1
        className="ds-hero-title-anim"
        style={{
          margin: 0,
          fontSize: "clamp(38px, 5.2vw, 72px)",
          fontWeight: 600,
          lineHeight: 1.12,
          textTransform: "none",
          color: "var(--color-text)",
          letterSpacing: "-0.02em",
        }}
      >
        {t("home.heroTitle1")}
        <br />
        {t("home.heroTitle2")}
      </h1>

      <p
        style={{
          margin: 0,
          fontSize: "clamp(16px, 1.3vw, 18px)",
          lineHeight: 1.5,
          color: "var(--color-text-muted)",
          maxWidth: 560,
        }}
      >
        {t("home.heroSubtitle")}
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 4 }}>
        <Link href="/booking" className="ds-btn-signal">
          {t("home.heroCtaPrimary")}
        </Link>
        <Link href="/packages" className="ds-btn-glass">
          {t("home.heroCtaSecondary")}
        </Link>
      </div>

      <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: "var(--color-text-muted)" }}>
        {t("home.heroCoverage")}
      </p>
    </div>
  );
}
