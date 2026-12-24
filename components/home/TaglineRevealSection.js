"use client";
import React, { useEffect, useRef, useState } from "react";
import { useMotionQuality } from "../motion/MotionKit";

const TAGLINE_LINES = [
  "Optical surveillance engineered for clarity,",
  "installed with accountability across every site.",
];

export default function TaglineRevealSection() {
  const sectionRef = useRef(null);
  const { reduced } = useMotionQuality();
  const [revealedCount, setRevealedCount] = useState(0);

  const words = TAGLINE_LINES.flatMap((line, lineIndex) =>
    line.split(" ").map((word, wordIndex, arr) => ({
      word,
      isLastInLine: wordIndex === arr.length - 1,
      lineIndex,
    }))
  );

  useEffect(() => {
    if (reduced) {
      setRevealedCount(words.length);
      return;
    }

    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setRevealedCount(words.length);
      return;
    }

    let timerIds = [];
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          words.forEach((_, idx) => {
            const id = window.setTimeout(() => {
              setRevealedCount((prev) => Math.max(prev, idx + 1));
            }, idx * 75);
            timerIds.push(id);
          });
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    obs.observe(el);
    return () => {
      obs.disconnect();
      timerIds.forEach((id) => window.clearTimeout(id));
    };
  }, [reduced, words.length]);

  return (
    <section
      ref={sectionRef}
      aria-label="Precision surveillance commitment"
      style={{
        minHeight: "auto",
        padding: "clamp(48px, 6vw, 80px) var(--site-pad-x)",
        maxWidth: 1440,
        margin: "0 auto",
      }}
    >
      <div style={{ maxWidth: 680 }}>
        <p className="ds-kicker caption-3" style={{ marginBottom: 16 }}>
          PRECISION IN MOTION
        </p>
        <h2
          className="heading-2"
          style={{
            margin: 0,
            color: "var(--color-text)",
            lineHeight: 1.15,
            textWrap: "balance",
          }}
        >
          {words.map((item, idx) => {
            const active = reduced || idx < revealedCount;
            return (
              <React.Fragment key={`${item.lineIndex}-${idx}`}>
                <span
                  style={{
                    display: "inline-block",
                    opacity: active ? 1 : 0.28,
                    transition: reduced
                      ? "none"
                      : "opacity 600ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  {item.word}
                </span>
                {item.isLastInLine ? <br /> : " "}
              </React.Fragment>
            );
          })}
        </h2>
      </div>
    </section>
  );
}
