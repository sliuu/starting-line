"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./Reveal.module.css";

/**
 * Reveals its children when they scroll into view — the whole "progressively
 * load as you scroll" effect, with no library.
 *
 * How it works: the browser's native IntersectionObserver tells us when this
 * block enters the viewport; we flip a class that CSS transitions from
 * (invisible, nudged down) to (visible, in place). We reveal ONCE and then stop
 * observing, so scrolling back up doesn't re-hide anything.
 *
 * `delay` staggers sibling reveals (e.g. a heading before its slider).
 */
export default function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect(); // reveal once, then stop watching
        }
      },
      // Fire a little before the block is fully on-screen.
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${styles.reveal} ${shown ? styles.shown : ""} ${className ?? ""}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
