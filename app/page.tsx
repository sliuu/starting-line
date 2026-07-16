import Explorer from "@/components/Explorer";

export default function Home() {
  return (
    <main className="page">
      <h1>Starting Line</h1>
      <p className="tagline">
        How much does <em>when</em> you started investing affect a fixed
        buy-and-hold strategy?
      </p>

      {/* Interactive controls + comparison panels. Client Component — it owns
          the control state and runs the backtests live in the browser. */}
      <Explorer />
    </main>
  );
}
