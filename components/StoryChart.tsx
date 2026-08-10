"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import type { BacktestResult } from "@/lib/backtest";
import StorySlider from "./StorySlider";
import styles from "./StoryChart.module.css";

interface StoryChartProps {
  startYear: number;
  minStartYear: number;
  maxStartYear: number;
  onStartYear: (year: number) => void;
  result: BacktestResult | null;
  /** Starting amount, for the lowest-point-vs-initial comparison. */
  initial: number;
  /** Shared y-axis domain + ticks, identical across both charts. */
  yDomain: [number, number];
  yTicks: number[];
}

// Precise money for the readouts: 203200 -> "$203,200".
const fullMoney = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

// Compact money for axis ticks: 200000 -> "$200K", 1500000 -> "$1.5M".
const compactMoney = (n: number) =>
  n.toLocaleString("en-US", {
    notation: "compact",
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 1,
  });

export default function StoryChart({
  startYear,
  minStartYear,
  maxStartYear,
  onStartYear,
  result,
  initial,
  yDomain,
  yTicks,
}: StoryChartProps) {
  // Lowest balance reached during the invested years (excluding the start),
  // and how far that is from what you put in.
  const lowest = result
    ? Math.min(...result.series.slice(1).map((p) => p.value))
    : null;
  const delta = lowest != null ? lowest / initial - 1 : null;
  const lowestText =
    lowest != null && delta != null
      ? `${fullMoney(lowest)} (${delta >= 0 ? "+" : "−"}${Math.abs(
          delta * 100,
        ).toFixed(0)}%)`
      : "—";

  return (
    <div className={styles.chart}>
      <div className={styles.yearLabel}>
        <em>{startYear}</em>
      </div>
      <StorySlider
        min={minStartYear}
        max={maxStartYear}
        step={1}
        value={startYear}
        onChange={onStartYear}
        minLabel={String(minStartYear)}
        maxLabel={String(maxStartYear)}
        ariaLabel={`Start year, currently ${startYear}`}
      />

      <div className={styles.plot}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={result?.series ?? []}
            margin={{ top: 8, right: 4, bottom: 4, left: 4 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis dataKey="year" hide />
            <YAxis
              domain={yDomain}
              ticks={yTicks}
              tickFormatter={compactMoney}
              tickLine={false}
              axisLine={false}
              width={48}
            />
            {/* Stroke color comes from CSS (.plot :global(...)), because var()
                does not resolve in Recharts' SVG stroke attribute. */}
            <Line
              type="monotone"
              dataKey="value"
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <dl className={styles.stats}>
        <div className={styles.statRow}>
          <dt className={styles.statLabel}>Final value:</dt>
          <dd className={styles.finalValue}>
            {result ? fullMoney(result.stats.finalValue) : "—"}
          </dd>
        </div>
        <div className={styles.statRow}>
          <dt className={styles.statLabel}>Lowest point:</dt>
          <dd className={styles.lowest}>{lowestText}</dd>
        </div>
      </dl>
    </div>
  );
}
