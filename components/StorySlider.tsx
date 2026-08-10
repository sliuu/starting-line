"use client";

import styles from "./StorySlider.module.css";

/**
 * The editorial slider used throughout the story: a thin rule flanked by its
 * min/max labels, with the live value shown in the sentence above it (composed
 * by the caller, not here). A native <input type="range"> under the hood, so
 * it's keyboard-operable and accessible for free.
 */
interface StorySliderProps {
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  minLabel: string;
  maxLabel: string;
  ariaLabel: string;
  /** "accent" = maroon rule + hollow thumb (inputs); "ink" = black rule + solid
      thumb (the allocation strategy choice). */
  tone?: "accent" | "ink";
}

export default function StorySlider({
  min,
  max,
  step = 1,
  value,
  onChange,
  minLabel,
  maxLabel,
  ariaLabel,
  tone = "accent",
}: StorySliderProps) {
  return (
    <div className={styles.row}>
      <span className={styles.end}>{minLabel}</span>
      <input
        type="range"
        className={`${styles.slider} ${tone === "ink" ? styles.ink : ""}`}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={ariaLabel}
      />
      <span className={styles.end}>{maxLabel}</span>
    </div>
  );
}
