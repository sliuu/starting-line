import raw from "./returns.json";
import type { ReturnRow } from "@/lib/backtest";

// The canonical ReturnRow shape lives in lib/backtest.ts (the engine owns the
// contract for its input). Re-exported here so UI code can import it alongside
// the data from one place.
export type { ReturnRow };

// Real annual data, 1928–2025 (98 years), from Aswath Damodaran (NYU Stern),
// "Historical Returns on Stocks, Bonds and Bills — United States", sheet
// "Returns by year":
//   stock     = S&P 500 total return incl. dividends
//   bond      = 10-year US Treasury total return
//   inflation = annual CPI inflation (Damodaran's "Inflation Rate" column,
//               sourced from FRED / U.S. BLS CPI)
// File: https://pages.stern.nyu.edu/~adamodar/pc/datasets/histretSP.xls
// Retrieved 2026-07-15; workbook last updated 2026-01-01 (covers through 2025).
export const returns: ReturnRow[] = raw;
