"use client";

import { useId } from "react";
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
  /** Clean shared tick values matching yDomain. */
  yTicks: number[];
}

// Compact axis money: 10000 -> "$10k", 12500 -> "$12.5k", 0 -> "$0".
const axisMoney = (n: number) =>
  n === 0
    ? "$0"
    : `$${(n / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })}k`;

// X-axis ticks anchored on the START year — the whole tool is about start
// years, so that label must be on the axis. Steps by a clean interval; the
// window's final year is appended so the end is labeled too.
// Decade multiples inside [min, max], for the year slider's snap ticks.
function decadeTicks(min: number, max: number): number[] {
  const ticks: number[] = [];
  for (let y = Math.ceil(min / 10) * 10; y <= max; y += 10) ticks.push(y);
  return ticks;
}

function xTicks(startYear: number, years: number): number[] {
  const step = years > 20 ? 10 : years > 8 ? 5 : 2;
  const ticks: number[] = [];
  for (let y = startYear; y <= startYear + years - step / 2; y += step)
    ticks.push(y);
  ticks.push(startYear + years);
  return ticks;
}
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
  yTicks,
}: PanelProps) {
  // Unique per panel instance — three panels each need their own datalist.
  const ticksId = useId();
  const drawdownText = result
    ? result.stats.maxDrawdown > 0
      ? `−${pct(result.stats.maxDrawdown)}` // minus sign: it's a drop
      : "0.0%"
    : "—";

  return (
    <section className={styles.panel}>
      {/* Card order: headline stats on top, chart in the middle, the year
          control at the bottom. */}
      <div className={styles.stats}>
        <div className={styles.statPrimary}>
          <span className={styles.statLabel}>
            Final value · started {startYear}
          </span>
          <span className={styles.statHero}>
            {result ? fullMoney(result.stats.finalValue) : "—"}
          </span>
          <span className={styles.statSecondary}>
            <span className={styles.statLabel}>Max drawdown</span>
            <span className={styles.statNegative}>{drawdownText}</span>
          </span>
        </div>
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
              {/* X axis keeps its line + tick marks so the timeline reads as a
                  timeline; both are styled to recessive hairlines in CSS. */}
              <XAxis
                dataKey="year"
                ticks={xTicks(startYear, result.series.length - 1)}
                tickLine={true}
                tickSize={4}
                axisLine={true}
                tickMargin={6}
              />
              <YAxis
                domain={yDomain}
                ticks={yTicks}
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

      {/* Year control lives at the bottom of the card. */}
      <div className={styles.yearControl}>
        <div className={styles.startLabel}>
          Started <span className={styles.startYear}>{startYear}</span>
        </div>
        <div className={styles.sliderRow}>
          <span className={styles.bound}>{minStartYear}</span>
          <input
            className={styles.startSlider}
            type="range"
            min={minStartYear}
            max={maxStartYear}
            step={1}
            list={ticksId}
            value={startYear}
            onChange={(e) => onStartYear(Number(e.target.value))}
            aria-label={`Start year, currently ${startYear}`}
          />
          <span className={styles.bound}>{maxStartYear}</span>
        </div>
        {/* Snap ticks at decades within the currently valid range. */}
        <datalist id={ticksId}>
          {decadeTicks(minStartYear, maxStartYear).map((y) => (
            <option key={y} value={y} />
          ))}
        </datalist>
      </div>
    </section>
  );
}
