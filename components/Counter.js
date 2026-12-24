"use client";
import { useEffect, useRef, useState } from "react";
export default function Counter({ n, s }) {
  const r = useRef(),
    [v, setV] = useState(0);
  useEffect(() => {
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) {
      setV(n);
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let i = 0;
      const x = setInterval(() => {
        i += Math.ceil(n / 40);
        if (i >= n) {
          i = n;
          clearInterval(x);
        }
        setV(i);
      }, 30);
    });
    io.observe(r.current);
    return () => io.disconnect();
  }, [n]);
  return (
    <b ref={r}>
      {v}
      {s}
    </b>
  );
}
