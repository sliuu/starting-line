"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  Tooltip,
} from "recharts";
import type { BacktestResult, SeriesPoint } from "@/lib/backtest";
import styles from "./Panel.module.css";

interface PanelProps {
  startYear: number;
  minStartYear: number;
  maxStartYear: number;
  onStartYear: (year: number) => void;
  /** null = the holding window ran past the available data; panel is disabled. */
  result: BacktestResult | null;
  /** The fixed $10,000 starting line, drawn as a reference on the chart. */
  baseline: number;
  /** Shared y-axis domain [min, max] — identical across all panels so the
      comparison is honest. Computed once by the parent from all visible panels. */
  yDomain: [number, number];
}

// Compact axis money: 10000 -> "$10k", 12500 -> "$12.5k".
const axisMoney = (n: number) =>
  `$${(n / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })}k`;
// Full money for readouts and tooltip: 34453 -> "$34,453".
const fullMoney = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

// Custom hover tooltip. We only read the fields we use, so a small local prop
// type avoids Recharts' version-specific generics.
interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: SeriesPoint }>;
}
function ChartTooltip({ active, payload }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className={styles.tooltip}>
      <span className={styles.tooltipYear}>{point.year}</span>
      <span className={styles.tooltipValue}>{fullMoney(point.value)}</span>
    </div>
  );
}

export default function Panel({
  startYear,
  minStartYear,
  maxStartYear,
  onStartYear,
  result,
  baseline,
  yDomain,
}: PanelProps) {
  const drawdownText = result
    ? result.stats.maxDrawdown > 0
      ? `−${pct(result.stats.maxDrawdown)}` // minus sign: it's a drop
      : "0.0%"
    : "—";

  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.startLabel}>
          Started <span className={styles.startYear}>{startYear}</span>
        </div>
        <input
          className={styles.startSlider}
          type="range"
          min={minStartYear}
          max={maxStartYear}
          step={1}
          value={startYear}
          onChange={(e) => onStartYear(Number(e.target.value))}
          aria-label={`Start year, currently ${startYear}`}
        />
      </div>

      <div className={styles.chart}>
        {result ? (
          // ResponsiveContainer measures its parent (.chart) and sizes the SVG.
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={result.series}
              margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis dataKey="year" tickLine={false} axisLine={false} />
              <YAxis
                domain={yDomain}
                tickFormatter={axisMoney}
                tickLine={false}
                axisLine={false}
                width={52}
              />
              {/* The $10k starting line — makes "ended below where it started"
                  visible at a glance. */}
              <ReferenceLine y={baseline} strokeDasharray="4 4" />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone"
                dataKey="value"
                dot={false}
                strokeWidth={2}
                // v1: animation off so live redraws feel instant.
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className={styles.empty}>Not enough data for this window.</p>
        )}
      </div>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Final value</span>
          <span className={styles.statValue}>
            {result ? fullMoney(result.stats.finalValue) : "—"}
          </span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Max drawdown</span>
          <span className={`${styles.statValue} ${styles.statNegative}`}>
            {drawdownText}
          </span>
        </div>
      </div>
    </section>
  );
}
