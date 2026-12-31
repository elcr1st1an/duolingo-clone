"use client";

import { useEffect, useRef, useState } from "react";
import { countAt } from "./presentation";

export function AnimatedCounter({ value, duration = 450 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(value);
  const current = useRef(value);

  useEffect(() => {
    const from = current.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || duration <= 0) {
      current.current = value;
      setDisplay(value);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      current.current = countAt(from, value, (now - start) / duration);
      setDisplay(current.current);
      if (now - start < duration) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return <span><span aria-hidden="true">{display}</span><span className="sr-only">{value}</span></span>;
}
