"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts from 0 to `to` the first time it is seen. The server renders the final number, so it is right
 * without JavaScript, under reduced motion and for screen readers.
 */
export default function CountUp({ to, ms = 1200, delay = 0, className = "" }: { to: number; ms?: number; delay?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(to);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let timer = 0;
    const run = () => {
      setN(0);
      timer = window.setTimeout(() => {
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / ms);
          setN(Math.round(to * (1 - Math.pow(1 - t, 2))));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }, delay);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        run();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [to, ms, delay]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      <span aria-hidden>{n}</span>
      <span className="sr-only">{to}</span>
    </span>
  );
}
