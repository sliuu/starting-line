"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import type { BacktestResult } from "@/lib/backtest";
import styles from "./Panel.module.css";

interface PanelProps {
  title: string;
  /** null = the holding window ran past the available data; panel is disabled. */
  result: BacktestResult | null;
  /** The fixed $10,000 starting line, drawn as a reference on the chart. */
  baseline: number;
  /** Shared y-axis domain [min, max] — identical across all panels so the
      comparison is honest. Computed once by the page from all visible panels. */
  yDomain: [number, number];
}

// Compact axis money: 10000 -> "$10k", 12500 -> "$12.5k".
const axisMoney = (n: number) =>
  `$${(n / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })}k`;

export default function Panel({ title, result, baseline, yDomain }: PanelProps) {
  return (
    <section className={styles.panel}>
      <h2 className={styles.title}>{title}</h2>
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
              <Line
                type="monotone"
                dataKey="value"
                dot={false}
                strokeWidth={2}
                // v1: animation off so live redraws (later steps) feel instant.
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className={styles.empty}>Not enough data for this window.</p>
        )}
      </div>
    </section>
  );
}
