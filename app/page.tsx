import Panel from "@/components/Panel";
import { returns } from "@/data/returns";
import { runBacktest } from "@/lib/backtest";

const INITIAL = 10_000;

export default function Home() {
  // STEP 3: a single hardcoded panel. The placeholder dataset only spans
  // 2000–2009, so we use a 10-year window (the default 20-year window would
  // return null until real data lands). Controls and the other two panels
  // arrive in later steps.
  const result = runBacktest(returns, {
    startYear: 2000,
    years: 10,
    allocation: { stock: 0.6, bond: 0.4 },
    initial: INITIAL,
  });

  return (
    <main className="page">
      <h1>Starting Line</h1>
      <p className="tagline">
        How much does <em>when</em> you started investing affect a fixed
        buy-and-hold strategy?
      </p>

      <div className="panels">
        {result && (
          <Panel
            title="Starting 2000 · 60 / 40"
            result={result}
            baseline={INITIAL}
          />
        )}
      </div>
    </main>
  );
}
