/**
 * Starting Line — backtest engine
 *
 * Pure and framework-free. No React, no data imports: it takes the return rows
 * and parameters as arguments and returns a plain result object, so it can be
 * unit-tested in complete isolation.
 *
 * MODEL: ANNUAL REBALANCING. Every year we reset to the target weights, so a
 * given year's portfolio return is simply the weighted average of that year's
 * asset returns. The weighted-average shortcut below is ONLY valid because we
 * rebalance annually. Do NOT add a no-rebalance mode in v1.
 */

/** One year of annual TOTAL returns, expressed as decimals (0.10 = +10%). */
export interface ReturnRow {
  year: number;
  stock: number; // S&P 500 annual total return (incl. dividends)
  bond: number; // 10-year Treasury annual total return
  inflation: number; // annual CPI change
}

/** Target portfolio weights; stock + bond must sum to 1. */
export interface Allocation {
  stock: number;
  bond: number;
}

export interface BacktestParams {
  startYear: number;
  years?: number; // holding period in years; default 20
  allocation: Allocation;
  initial?: number; // starting balance; default 10_000
  real?: boolean; // inflation-adjust everything; default false (nominal)
}

/** One plotted point: the portfolio value at the START of `year`. */
export interface SeriesPoint {
  year: number;
  value: number;
}

export interface BacktestStats {
  cagr: number; // compound annual growth rate over the whole window
  maxDrawdown: number; // largest peak-to-trough drop, as a positive fraction
  finalValue: number; // ending balance (real or nominal per `real`)
}

export interface BacktestResult {
  series: SeriesPoint[];
  stats: BacktestStats;
}

export function runBacktest(
  rows: ReturnRow[],
  {
    startYear,
    years = 20,
    allocation,
    initial = 10_000,
    real = false,
  }: BacktestParams,
): BacktestResult | null {
  // 1. Slice the holding window [startYear, startYear + years).
  //    e.g. a 20-year window from 1960 covers 1960–1979 (20 rows) and yields
  //    21 series points: the seed at 1960 plus one per year through 1980.
  const window = rows
    .filter((r) => r.year >= startYear && r.year < startYear + years)
    .sort((a, b) => a.year - b.year);

  // Incomplete window (not enough data) — the caller disables that panel.
  if (window.length < years) return null;

  // 2. Running state.
  let nominal = initial; // nominal balance
  let cumInflation = 1; // cumulative inflation factor
  let peak = initial; // highest `shown` value seen so far
  let maxDrawdown = 0; // largest fractional drop below a peak

  // The series is seeded with the starting point. At the start cumInflation = 1,
  // so `shown` equals `initial` in both nominal and real mode — hence peak = initial.
  const series: SeriesPoint[] = [{ year: startYear, value: initial }];

  for (const d of window) {
    // 3. ANNUAL REBALANCING: this year's portfolio return is the weighted
    //    average of the asset returns (valid ONLY because we rebalance yearly).
    const portReturn = allocation.stock * d.stock + allocation.bond * d.bond;
    nominal *= 1 + portReturn;
    cumInflation *= 1 + d.inflation;

    // 4. `shown` respects the real/nominal toggle, so the series point, the
    //    peak, and the drawdown are all measured on the same basis.
    const shown = real ? nominal / cumInflation : nominal;

    // maxDrawdown is measured on ANNUAL CLOSES only — it understates intra-year
    // drops. This is intentional for v1.
    if (shown > peak) peak = shown;
    const drawdown = (peak - shown) / peak;
    if (drawdown > maxDrawdown) maxDrawdown = drawdown;

    // 5. End of year d = start of year d+1.
    series.push({ year: d.year + 1, value: shown });
  }

  // 6. Final stats. finalValue and cagr follow the same real/nominal basis.
  const finalValue = real ? nominal / cumInflation : nominal;
  const cagr = (finalValue / initial) ** (1 / years) - 1;

  // 7.
  return { series, stats: { cagr, maxDrawdown, finalValue } };
}
