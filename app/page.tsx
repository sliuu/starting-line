import Panel from "@/components/Panel";
import { returns } from "@/data/returns";
import { runBacktest, type BacktestResult } from "@/lib/backtest";

const INITIAL = 10_000;

// STEP 4: three panels, still hardcoded. The placeholder dataset only spans
// 2000–2009, so we use a 5-year horizon with three complete, distinct windows.
// The global horizon/allocation controls (step 5) and real data replace these.
const YEARS = 5;
const ALLOCATION = { stock: 0.6, bond: 0.4 };
const START_YEARS = [2000, 2002, 2005];

/**
 * The single most important UI rule: all visible panels share ONE y-scale, or
 * the comparison is dishonest. We take the min/max across every point of every
 * NON-NULL panel, always include the $10k baseline so it stays on-screen, pad a
 * little, and round outward to clean $1k bounds so the axis ticks are tidy.
 */
function sharedYDomain(
  results: (BacktestResult | null)[],
  baseline: number,
): [number, number] {
  const values = results.flatMap((r) => (r ? r.series.map((p) => p.value) : []));
  values.push(baseline);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.05;
  return [
    Math.floor((min - pad) / 1000) * 1000,
    Math.ceil((max + pad) / 1000) * 1000,
  ];
}

export default function Home() {
  const panels = START_YEARS.map((startYear) => ({
    startYear,
    result: runBacktest(returns, {
      startYear,
      years: YEARS,
      allocation: ALLOCATION,
      initial: INITIAL,
    }),
  }));

  const yDomain = sharedYDomain(
    panels.map((p) => p.result),
    INITIAL,
  );

  return (
    <main className="page">
      <h1>Starting Line</h1>
      <p className="tagline">
        How much does <em>when</em> you started investing affect a fixed
        buy-and-hold strategy?
      </p>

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
    </main>
  );
}
