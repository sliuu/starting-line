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
        <input
          id="allocation"
          className={styles.slider}
          type="range"
          min={0}
          max={100}
          step={1}
          value={stockPct}
          onChange={(e) => onStockPct(Number(e.target.value))}
        />
      </div>

      <div className={`${styles.group} ${styles.grow}`}>
        <label className={styles.label} htmlFor="horizon">
          Horizon — <span className={styles.value}>{years} years</span>
        </label>
        <input
          id="horizon"
          className={styles.slider}
          type="range"
          min={5}
          max={40}
          step={1}
          value={years}
          onChange={(e) => onYears(Number(e.target.value))}
        />
      </div>

      <div className={styles.group}>
        <span className={styles.label}>Dollars</span>
        <label className={styles.toggle}>
          <input
            type="checkbox"
            checked={real}
            onChange={(e) => onReal(e.target.checked)}
          />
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
