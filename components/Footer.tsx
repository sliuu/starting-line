import styles from "./Footer.module.css";

// Static site footer. Server Component — no interactivity beyond a native
// <details> disclosure, which needs no JS.
//
// PLACEHOLDERS still to fill: [PORTFOLIO_URL], [LINKEDIN_URL], and the
// "How I built this" target (currently a dead #how-i-built-this anchor).
const REPO_URL = "https://github.com/sliuu/starting-line";
const SOURCE_LINK =
  "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/histretSP.html";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
      <p className={styles.thesis}>
        The same buy-and-hold strategy can end in very different places —
        this tool explores how much the outcome depends on when you started.
      </p>

      <div className={styles.meta}>
        <p>
          Data:{" "}
          <a href={SOURCE_LINK}>Aswath Damodaran, NYU Stern</a> — annual
          S&amp;P 500 total returns (incl. dividends), 10-year Treasury total
          returns, and CPI inflation (via FRED/BLS). 1928–2025. Data through
          2025.
        </p>

        <details className={styles.methodology}>
          <summary>Methodology</summary>
          <p>
            Returns are annual — intra-year movement isn&apos;t modeled, so max
            drawdown is measured on year-end values and understates intra-year
            drops. The portfolio rebalances to its target weights every year.
            Accumulation-only: no contributions or withdrawals after the
            initial $10,000.
          </p>
        </details>
      </div>

      <div className={styles.links}>
        <p>
          Built by <a href="[PORTFOLIO_URL]">Stephanie Liu</a> ·{" "}
          <a href="https://github.com/sliuu">GitHub</a> ·{" "}
          <a href="[LINKEDIN_URL]">LinkedIn</a>
        </p>
        <p>
          Built with React, Next.js, TypeScript, Recharts ·{" "}
          <a href={REPO_URL}>Source on GitHub</a> ·{" "}
          <a href="#how-i-built-this">How I built this</a>
        </p>
      </div>

      <p className={styles.disclaimer}>
        For educational purposes only; not financial advice. Past performance
        does not predict future results.
      </p>
      </div>
    </footer>
  );
}
