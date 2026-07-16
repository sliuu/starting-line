"use client";

import { useMemo, useState } from "react";
import Controls from "./Controls";
import Panel from "./Panel";
import { returns } from "@/data/returns";
import { runBacktest } from "@/lib/backtest";

const INITIAL = 10_000;

// Curated default start years — three distinct eras. Per-panel start year
// becomes selectable in step 6; fixed for now.
const START_YEARS = [1960, 1980, 2000];

// Earliest selectable start year (step 6's slider floor). The dataset reaches
// back to 1928, but we pin the usable start to 1950 — the pre-1950 rows remain
// for context/credit but the tool focuses on the post-war market regime.
const MIN_START_YEAR = 1950;

const DEFAULT_STOCK_PCT = 60; // 60/40 split
const DEFAULT_YEARS = 20; // spec default holding period

/**
 * The single most important UI rule: all visible panels share ONE y-scale, or
 * the comparison is dishonest.
 *
 * The scale is the ENVELOPE of every outcome the allocation slider can reach for
 * the current horizon — the min/max across ALL allocations (0–100% in the
 * slider's 1% steps), all start years, every point, plus the $10k baseline. That
 * way sliding allocation moves the lines against a FIXED frame; the axis only
 * re-fits when the horizon or real/nominal mode changes (genuinely different
 * outcomes). Note the endpoints alone aren't enough: because returns compound, a
 * blended allocation can exceed both the all-stock and all-bond paths, so we
 * must actually sweep the allocations.
 */
function envelopeYDomain(
  startYears: number[],
  years: number,
  real: boolean,
  baseline: number,
): [number, number] {
  let min = baseline;
  let max = baseline;
  for (let pct = 0; pct <= 100; pct++) {
    const allocation = { stock: pct / 100, bond: 1 - pct / 100 };
    for (const startYear of startYears) {
      const r = runBacktest(returns, {
        startYear,
        years,
        allocation,
        initial: baseline,
        real,
      });
      if (!r) continue;
      for (const p of r.series) {
        if (p.value < min) min = p.value;
        if (p.value > max) max = p.value;
      }
    }
  }
  const pad = (max - min) * 0.05;
  return [
    Math.floor((min - pad) / 1000) * 1000,
    Math.ceil((max + pad) / 1000) * 1000,
  ];
}

export default function Explorer() {
  const [stockPct, setStockPct] = useState(DEFAULT_STOCK_PCT);
  const [years, setYears] = useState(DEFAULT_YEARS);
  const [real, setReal] = useState(false);

  // Derived, not state: the allocation the engine expects. Bonds are whatever
  // stocks are not, so the two weights always sum to 1.
  const allocation = { stock: stockPct / 100, bond: 1 - stockPct / 100 };

  // The engine now runs in the browser, live on every control change. With three
  // ~20-point series this is trivially cheap — no throttling needed (see step 5).
  const panels = START_YEARS.map((startYear) => ({
    startYear,
    result: runBacktest(returns, {
      startYear,
      years,
      allocation,
      initial: INITIAL,
      real,
    }),
  }));

  // Stable across allocation drags: depends only on horizon + real/nominal, so
  // the sweep is memoized on [years, real] (START_YEARS/INITIAL are constants).
  const yDomain = useMemo(
    () => envelopeYDomain(START_YEARS, years, real, INITIAL),
    [years, real],
  );

  return (
    <>
      <Controls
        stockPct={stockPct}
        onStockPct={setStockPct}
        years={years}
        onYears={setYears}
        real={real}
        onReal={setReal}
      />

      <div className="panels">
        {panels.map((p) => (
          <Panel
            key={p.startYear}
            title={`Started ${p.startYear}`}
            result={p.result}
            baseline={INITIAL}
            yDomain={yDomain}
          />
        ))}
      </div>
    </>
  );
}
