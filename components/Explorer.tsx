"use client";

import { useMemo, useState } from "react";
import Controls from "./Controls";
import Panel from "./Panel";
import { returns } from "@/data/returns";
import { runBacktest } from "@/lib/backtest";

const INITIAL = 10_000;

// The dataset is sorted ascending, so the last row is the most recent year a
// holding window can end on.
const LAST_DATA_YEAR = returns[returns.length - 1].year;

// Earliest selectable start year. The dataset reaches back to 1928, but we pin
// the usable start to 1950 — the pre-1950 rows stay for context/credit while the
// tool focuses on the post-war market regime.
const MIN_START_YEAR = 1950;

const DEFAULT_STOCK_PCT = 60; // 60/40 split
const DEFAULT_YEARS = 20; // spec default holding period
const DEFAULT_START_YEARS = [1960, 1980, 2000]; // three distinct eras

/**
 * The single most important UI rule: all visible panels share ONE y-scale, or
 * the comparison is dishonest.
 *
 * The scale is the ENVELOPE of every outcome the allocation slider can reach for
 * the current start years and horizon — the min/max across ALL allocations
 * (0–100% in the slider's 1% steps), every panel, every point, plus the $10k
 * baseline. So sliding allocation moves the lines against a FIXED frame; the
 * axis only re-fits when the horizon, real/nominal mode, or a start year changes
 * (genuinely different outcomes). The endpoints alone aren't enough: because
 * returns compound, a blended allocation can exceed both the all-stock and
 * all-bond paths, so we must actually sweep the allocations.
 */
function envelopeYScale(
  startYears: number[],
  years: number,
  real: boolean,
  baseline: number,
): { domain: [number, number]; ticks: number[] } {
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

  // Round the bounds outward to a "nice" tick step (1/2/2.5/5 × 10^n) chosen so
  // the axis gets 3–6 clean ticks. The floor is clamped at $0 — a buy-and-hold
  // balance can't go negative, so the axis must not imply it can.
  const span = max - min;
  const rawStep = span / 4;
  const mag = 10 ** Math.floor(Math.log10(rawStep));
  const step =
    [1, 2, 2.5, 5, 10].find((m) => rawStep <= m * mag)! * mag;
  const lo = Math.max(0, Math.floor(min / step) * step);
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let t = lo; t <= hi + step / 2; t += step) ticks.push(t);
  return { domain: [lo, hi], ticks };
}

export default function Explorer() {
  const [stockPct, setStockPct] = useState(DEFAULT_STOCK_PCT);
  const [years, setYears] = useState(DEFAULT_YEARS);
  const [real, setReal] = useState(false);
  const [startYears, setStartYears] = useState(DEFAULT_START_YEARS);

  // The latest start year that still leaves a full `years`-long window inside the
  // data (a window covers [start, start + years - 1]).
  const maxStartYear = LAST_DATA_YEAR - years + 1;

  // Changing the horizon can push an existing start year past the new max, so we
  // clamp every start year down to keep all windows valid. React batches these
  // two state updates into one re-render.
  function handleYears(nextYears: number) {
    setYears(nextYears);
    const nextMax = LAST_DATA_YEAR - nextYears + 1;
    setStartYears((prev) => prev.map((sy) => Math.min(sy, nextMax)));
  }

  function handleStartYear(index: number, year: number) {
    setStartYears((prev) => prev.map((sy, i) => (i === index ? year : sy)));
  }

  // Derived, not state: the allocation the engine expects. Bonds are whatever
  // stocks are not, so the two weights always sum to 1.
  const allocation = { stock: stockPct / 100, bond: 1 - stockPct / 100 };

  // The engine runs in the browser, live on every control change. With three
  // small series this is trivially cheap — no throttling needed.
  const panels = startYears.map((startYear) => ({
    startYear,
    result: runBacktest(returns, {
      startYear,
      years,
      allocation,
      initial: INITIAL,
      real,
    }),
  }));

  // Stable across allocation drags: depends on start years + horizon + real, so
  // the sweep is memoized on those (INITIAL is constant).
  const yScale = useMemo(
    () => envelopeYScale(startYears, years, real, INITIAL),
    [startYears, years, real],
  );

  return (
    <>
      <Controls
        stockPct={stockPct}
        onStockPct={setStockPct}
        years={years}
        onYears={handleYears}
        real={real}
        onReal={setReal}
      />

      <div className="panels">
        {panels.map((p, i) => (
          <Panel
            key={i}
            startYear={p.startYear}
            minStartYear={MIN_START_YEAR}
            maxStartYear={maxStartYear}
            onStartYear={(year) => handleStartYear(i, year)}
            result={p.result}
            baseline={INITIAL}
            yDomain={yScale.domain}
            yTicks={yScale.ticks}
          />
        ))}
      </div>
    </>
  );
}
