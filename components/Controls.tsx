"use client";

import styles from "./Controls.module.css";

interface ControlsProps {
  /** Stock percentage 0–100; bonds are the remainder. */
  stockPct: number;
  onStockPct: (pct: number) => void;
  /** Holding period in years, 5–40. */
  years: number;
  onYears: (years: number) => void;
  /** true = inflation-adjusted (real); false = nominal. */
  real: boolean;
  onReal: (real: boolean) => void;
}

// Global controls applied to ALL panels. This component is presentational: it
// holds no state, just current values + setters ("controlled inputs"). Native
// <input> elements keep everything keyboard-operable and accessible for free.
export default function Controls({
  stockPct,
  onStockPct,
  years,
  onYears,
  real,
  onReal,
}: ControlsProps) {
  const bondPct = 100 - stockPct;

  return (
    <div className={styles.bar}>
      <div className={`${styles.group} ${styles.grow}`}>
        <label className={styles.label} htmlFor="allocation">
          Allocation —{" "}
          <span className={styles.value}>
            Stocks {stockPct}% / Bonds {bondPct}%
          </span>
        </label>
        {/* datalist ticks render on the track and the thumb snaps to them
            while dragging (native browser behavior); step=1 still allows fine
            values between ticks via keyboard or careful dragging. */}
        <div className={styles.sliderRow}>
          <span className={styles.bound}>0%</span>
          <input
            id="allocation"
            className={styles.slider}
            type="range"
            min={0}
            max={100}
            step={1}
            list="allocation-ticks"
            value={stockPct}
            onChange={(e) => onStockPct(Number(e.target.value))}
          />
          <span className={styles.bound}>100%</span>
        </div>
        <datalist id="allocation-ticks">
          {[0, 20, 40, 60, 80, 100].map((v) => (
            <option key={v} value={v} />
          ))}
        </datalist>
      </div>

      <div className={`${styles.group} ${styles.grow}`}>
        <label className={styles.label} htmlFor="horizon">
          Horizon — <span className={styles.value}>{years} years</span>
        </label>
        <div className={styles.sliderRow}>
          <span className={styles.bound}>5</span>
          <input
            id="horizon"
            className={styles.slider}
            type="range"
            min={5}
            max={40}
            step={1}
            list="horizon-ticks"
            value={years}
            onChange={(e) => onYears(Number(e.target.value))}
          />
          <span className={styles.bound}>40</span>
        </div>
        <datalist id="horizon-ticks">
          {[10, 20, 30, 40].map((v) => (
            <option key={v} value={v} />
          ))}
        </datalist>
      </div>

      <div className={styles.group}>
        <span className={styles.label}>Dollars</span>
        {/* A real checkbox (visually hidden) drives a styled switch, so
            keyboard focus, space-to-toggle, and screen readers all work
            natively; role="switch" announces it as a toggle. */}
        <label className={styles.toggle}>
          <input
            type="checkbox"
            role="switch"
            className={styles.toggleInput}
            checked={real}
            onChange={(e) => onReal(e.target.checked)}
          />
          <span className={styles.toggleTrack} aria-hidden="true">
            <span className={styles.toggleThumb} />
          </span>
          Adjust for inflation (real)
        </label>
        {real && (
          <p className={styles.explainer}>
            Adjusted for inflation — each panel in its own start-year dollars.
          </p>
        )}
      </div>
    </div>
  );
}
