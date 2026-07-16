import raw from "./returns.json";
import type { ReturnRow } from "@/lib/backtest";

// The canonical ReturnRow shape lives in lib/backtest.ts (the engine owns the
// contract for its input). Re-exported here so UI code can import it alongside
// the data from one place.
export type { ReturnRow };

// TODO: Replace data/returns.json with real Damodaran (NYU Stern) data.
// The numbers there now are deliberately fake, round placeholders (2000–2009)
// so the math is easy to sanity-check by hand. Do not ship them.
export const returns: ReturnRow[] = raw;
