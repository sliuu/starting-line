import { test } from "node:test";
import assert from "node:assert/strict";
import { runBacktest, type ReturnRow } from "./backtest.ts";

// Assert two floats are equal within a small tolerance (backtest math compounds
// floating-point rounding, so exact equality is the wrong test).
function approx(actual: number, expected: number, eps = 1e-6) {
  assert.ok(
    Math.abs(actual - expected) < eps,
    `expected ${actual} to be within ${eps} of ${expected}`,
  );
}

// A realistic 5-year window: every asset moves every year, and stocks fall for
// TWO consecutive years (2012–2013) so the drawdown has to hold a peak across
// more than one year. These are invented numbers, but they're in the shape of
// real annual returns rather than round toy values.
const window: ReturnRow[] = [
  { year: 2010, stock: 0.15, bond: 0.06, inflation: 0.02 },
  { year: 2011, stock: 0.02, bond: 0.08, inflation: 0.03 },
  { year: 2012, stock: -0.12, bond: 0.05, inflation: 0.02 },
  { year: 2013, stock: -0.04, bond: 0.03, inflation: 0.01 },
  { year: 2014, stock: 0.22, bond: 0.04, inflation: 0.02 },
];

const sixtyForty = { stock: 0.6, bond: 0.4 };

test("60/40 nominal: full series and stats over a realistic 5-year window", () => {
  const r = runBacktest(window, {
    startYear: 2010,
    years: 5,
    allocation: sixtyForty,
  });
  assert.ok(r !== null);

  // Year-by-year, using the ANNUAL-REBALANCING weighted average each year:
  //   2010: 0.6*0.15 + 0.4*0.06 = +0.114  -> 10000 * 1.114   = 11140.00
  //   2011: 0.6*0.02 + 0.4*0.08 = +0.044  -> 11140  * 1.044   = 11630.16
  //   2012: 0.6*-0.12 + 0.4*0.05 = -0.052 -> 11630.16 * 0.948 = 11025.39
  //   2013: 0.6*-0.04 + 0.4*0.03 = -0.012 -> 11025.39 * 0.988 = 10893.09
  //   2014: 0.6*0.22 + 0.4*0.04 = +0.148  -> 10893.09 * 1.148 = 12505.26
  const expected = [
    [2010, 10_000],
    [2011, 11_140],
    [2012, 11_630.16],
    [2013, 11_025.39168],
    [2014, 10_893.08697984],
    [2015, 12_505.263852856317],
  ] as const;
  assert.equal(r.series.length, 6); // a 5-year window => 6 points (seed + one/yr)
  r.series.forEach((p, i) => {
    assert.equal(p.year, expected[i][0]);
    approx(p.value, expected[i][1]);
  });

  approx(r.stats.finalValue, 12_505.263852856317);
  approx(r.stats.cagr, 0.045727603244909654); // (12505.26/10000)^(1/5) - 1
  // Peak is 2012's close (11630.16); the two-year slide bottoms at 2014's close
  // (10893.09).  (11630.16 - 10893.09) / 11630.16 = 6.3376%.
  approx(r.stats.maxDrawdown, 0.06337600000000017);
});

test("60/40 real: inflation flows through, deepening the drawdown", () => {
  const r = runBacktest(window, {
    startYear: 2010,
    years: 5,
    allocation: sixtyForty,
    real: true,
  });
  assert.ok(r !== null);

  approx(r.stats.finalValue, 11_327.491519706173); // 12505.26 / cumInflation(1.1039747)
  approx(r.stats.cagr, 0.025242849822370905);

  // Key property: measured in real dollars the drawdown is DEEPER (9.08% vs the
  // 6.34% nominal figure above), because inflation keeps eroding purchasing
  // power while the portfolio is already falling. The toggle must reach the
  // drawdown calc, not just the final number.
  approx(r.stats.maxDrawdown, 0.09083284799068184);
  assert.ok(r.stats.maxDrawdown > 0.06337600000000017);
});

test("allocation changes the outcome: 100% stock is more volatile", () => {
  const r = runBacktest(window, {
    startYear: 2010,
    years: 5,
    allocation: { stock: 1, bond: 0 },
  });
  assert.ok(r !== null);

  // With no bond cushion the same two down years cut deeper:
  //   peak 2012 close = 11730, trough 2014 close = 9909.50
  //   (11730 - 9909.50) / 11730 = 15.52%   (vs 6.34% at 60/40)
  approx(r.stats.finalValue, 12_089.594879999999);
  approx(r.stats.cagr, 0.03868138793582965);
  approx(r.stats.maxDrawdown, 0.1552000000000001);
  assert.ok(r.stats.maxDrawdown > 0.06337600000000017);
});

test("returns null when the window is longer than the available data", () => {
  const r = runBacktest(window, {
    startYear: 2010,
    years: 6, // only 5 rows exist
    allocation: sixtyForty,
  });
  assert.equal(r, null);
});

test("defaults apply: years defaults to 20 (too long for the fixture -> null)", () => {
  const r = runBacktest(window, { startYear: 2010, allocation: sixtyForty });
  assert.equal(r, null);
});
