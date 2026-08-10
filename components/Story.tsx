"use client";

import { useState } from "react";
import Reveal from "./Reveal";
import StorySlider from "./StorySlider";
import StoryChart from "./StoryChart";
import { returns } from "@/data/returns";
import { runBacktest } from "@/lib/backtest";
import styles from "./Story.module.css";

const usd = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

// Story-wide inputs live here and flow down into each beat. The next step adds
// the two start years alongside these.
const MIN_AMOUNT = 10_000;
const MAX_AMOUNT = 1_000_000;

// A plain-language read on the current stock weight, shown under the slider.
function allocationMood(stockPct: number): string {
  if (stockPct <= 20) return "playing it very safe";
  if (stockPct <= 40) return "playing it safe";
  if (stockPct <= 60) return "balanced";
  if (stockPct <= 80) return "gotta risk it for the biscuit";
  return "no pain no gain";
}

// Data spans 1928–2025; the story lets you start no earlier than 1950.
const LAST_DATA_YEAR = returns[returns.length - 1].year;
const MIN_START_YEAR = 1950;

/**
 * Shared, fit-to-data y-scale for the two charts: min/max across both series,
 * rounded outward to a clean 1/2/2.5/5 step for 3–4 ticks. Not zero-based (it
 * hugs the data, matching the mockup) — but both charts share it, so comparing
 * them stays honest.
 */
function niceScale(values: number[]): {
  domain: [number, number];
  ticks: number[];
} {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || max || 1;
  const rawStep = span / 4; // aim for ~4–5 gridlines
  const mag = 10 ** Math.floor(Math.log10(rawStep));
  const step = [1, 2, 2.5, 5, 10].find((m) => rawStep <= m * mag)! * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let t = lo; t <= hi + step / 2; t += step) ticks.push(t);
  return { domain: [lo, hi], ticks };
}

export default function Story() {
  const [amount, setAmount] = useState(50_000);
  // Defaults follow the mockup's narrative framing (30-year horizon, a
  // conservative 30% start). Our earlier dashboard defaulted to 20yr / 60%.
  const [years, setYears] = useState(30);
  const [stockPct, setStockPct] = useState(30);
  const [startA, setStartA] = useState(1960);
  const [startB, setStartB] = useState(1980);

  // Latest start that still leaves a full window inside the data (30yr -> 1996).
  const maxStartYear = LAST_DATA_YEAR - years + 1;

  // Growing the horizon can push a start year past the new max, so clamp both.
  function handleYears(nextYears: number) {
    setYears(nextYears);
    const nextMax = LAST_DATA_YEAR - nextYears + 1;
    setStartA((s) => Math.min(s, nextMax));
    setStartB((s) => Math.min(s, nextMax));
  }

  const allocation = { stock: stockPct / 100, bond: 1 - stockPct / 100 };

  // Nominal only in the story (real/nominal is set aside for now).
  const resultA = runBacktest(returns, {
    startYear: startA,
    years,
    allocation,
    initial: amount,
  });
  const resultB = runBacktest(returns, {
    startYear: startB,
    years,
    allocation,
    initial: amount,
  });

  const allValues = [
    ...(resultA?.series ?? []),
    ...(resultB?.series ?? []),
  ].map((p) => p.value);
  const scale = allValues.length
    ? niceScale(allValues)
    : { domain: [0, 1] as [number, number], ticks: [] };

  return (
    <article className={styles.story}>
      {/* Intro */}
      <Reveal>
        <header className={styles.intro}>
          <p className={styles.overline}>
            How much does timing affect a fixed buy-and-hold strategy?
          </p>
          <h1 className={styles.title}>Starting Line</h1>
          <p className={styles.byline}>
            <span>by Stephanie Liu</span>
          </p>
          <p className={styles.lede}>
            I know that{" "}
            <em>&ldquo;time in the market beats timing the market&rdquo;</em>,
            but&hellip; how much does timing still matter? In a world of hyper
            valuations and an impending bubble (since 2016?), I know that stocks
            always beat bonds in the long run&hellip; but I couldn&rsquo;t help
            but wonder, what if I start at the wrong time? Like&hellip; right
            now?
          </p>
        </header>
      </Reveal>

      <Reveal>
        <div className={styles.divider} />
      </Reveal>

      {/* Congrats + the first input */}
      <Reveal>
        <p className={styles.prose}>
          Congrats! You just inherited a lump sum of money.
          <br />
          Or maybe, you&rsquo;ve been saving a while and just learned about the
          compounding power of investing.
        </p>
      </Reveal>

      <Reveal delay={120}>
        <section className={styles.beat}>
          <p className={styles.sentence}>
            You have <span className={styles.value}>{usd(amount)}</span> to
            invest
          </p>
          <StorySlider
            min={MIN_AMOUNT}
            max={MAX_AMOUNT}
            step={5_000}
            value={amount}
            onChange={setAmount}
            minLabel={usd(MIN_AMOUNT)}
            maxLabel={usd(MAX_AMOUNT)}
            ariaLabel="Amount to invest"
          />
        </section>
      </Reveal>

      <Reveal delay={120}>
        <section className={styles.beat}>
          <p className={styles.sentence}>
            You will save it for <span className={styles.value}>{years}</span>{" "}
            years
          </p>
          <StorySlider
            min={10}
            max={40}
            step={1}
            value={years}
            onChange={handleYears}
            minLabel="10 years"
            maxLabel="40 years"
            ariaLabel="Years to save"
          />
        </section>
      </Reveal>

      <Reveal>
        <div className={styles.divider} />
      </Reveal>

      {/* Allocation strategy */}
      <Reveal>
        <section className={styles.beat}>
          <h2 className={styles.heading}>Allocation strategy</h2>
          <p className={styles.prose}>
            Your allocation strategy determines how much risk you&rsquo;ll take
            on. Stocks are riskier, but tend, over the long run, to give you
            higher returns. Bonds are like loaning money with interest, and you
            can expect steady returns.
          </p>
        </section>
      </Reveal>

      <Reveal delay={120}>
        <section className={styles.beat}>
          <p className={styles.sentence}>
            Your allocation strategy{" "}
            <span className={styles.value}>
              {stockPct}% stocks / {100 - stockPct}% bonds
            </span>
          </p>
          <StorySlider
            min={0}
            max={100}
            step={5}
            value={stockPct}
            onChange={setStockPct}
            minLabel="0% stocks"
            maxLabel="100% stocks"
            ariaLabel="Stock allocation percentage"
            tone="ink"
          />
          <p className={styles.caption}>{allocationMood(stockPct)}</p>
        </section>
      </Reveal>

      {/* Comparison: same strategy, two different start years */}
      <Reveal>
        <p className={styles.prose}>
          Now how would things change depending on when you started?
        </p>
      </Reveal>

      <Reveal delay={120}>
        <div className={styles.charts}>
          <StoryChart
            startYear={startA}
            minStartYear={MIN_START_YEAR}
            maxStartYear={maxStartYear}
            onStartYear={setStartA}
            result={resultA}
            initial={amount}
            yDomain={scale.domain}
            yTicks={scale.ticks}
          />
          <StoryChart
            startYear={startB}
            minStartYear={MIN_START_YEAR}
            maxStartYear={maxStartYear}
            onStartYear={setStartB}
            result={resultB}
            initial={amount}
            yDomain={scale.domain}
            yTicks={scale.ticks}
          />
        </div>
      </Reveal>
    </article>
  );
}
