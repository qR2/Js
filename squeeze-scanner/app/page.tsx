"use client";

import { useEffect, useState, useCallback } from "react";
import { ScoredTicker } from "@/lib/scorer";
import TickerRow from "@/components/TickerRow";
import BreakdownModal from "@/components/BreakdownModal";
import AlertPanel from "@/components/AlertPanel";

const GRADES = ["ALL", "HOT", "WARM", "WATCH", "COLD"] as const;
type GradeFilter = (typeof GRADES)[number];

const TAGS = [
  { key: "shortInterest", label: "Short interest" },
  { key: "gammaExposure", label: "Gamma exposure" },
  { key: "callVolume",    label: "Call volume" },
  { key: "floatSize",     label: "Float size" },
  { key: "ivExpansion",   label: "IV expansion" },
  { key: "volumeZones",   label: "Volume zones" },
];

export default function Home() {
  const [tickers, setTickers]       = useState<ScoredTicker[]>([]);
  const [loading, setLoading]       = useState(true);
  const [marketOpen, setMarketOpen] = useState(false);
  const [updatedAt, setUpdatedAt]   = useState("");
  const [selected, setSelected]     = useState<ScoredTicker | null>(null);
  const [filter, setFilter]         = useState<GradeFilter>("ALL");
  const [showAlerts, setShowAlerts] = useState(false);
  const [search, setSearch]         = useState("");

  const fetchData = useCallback(async () => {
    try {
      const res  = await fetch("/api/scan");
      const json = await res.json();
      setTickers(json.tickers ?? []);
      setMarketOpen(json.marketOpen);
      setUpdatedAt(new Date(json.updatedAt).toLocaleTimeString());
    } catch {
      // silent retry on next interval
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, 30 * 60 * 1000);
    return () => clearInterval(id);
  }, [fetchData]);

  const visible = tickers
    .filter((t) => filter === "ALL" || t.grade === filter)
    .filter((t) => t.ticker.includes(search.toUpperCase()));

  const hotCount  = tickers.filter((t) => t.grade === "HOT").length;
  const warmCount = tickers.filter((t) => t.grade === "WARM").length;

  return (
    <main className="min-h-screen bg-[#f5f3ef] flex flex-col items-center py-10 px-4">
      {/* Header */}
      <div className="w-full max-w-xl mb-6">
        <div className="flex items-center justify-between mb-1">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold border ${
            marketOpen
              ? "bg-amber-50 border-amber-200 text-amber-700"
              : "bg-slate-100 border-slate-200 text-slate-500"
          }`}>
            {marketOpen ? "LIVE 🔥" : "CLOSED"}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAlerts((v) => !v)}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-medium transition-colors"
            >
              Discord Alerts
            </button>
            <button
              onClick={fetchData}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-medium transition-colors"
            >
              Refresh
            </button>
          </div>
        </div>

        <h1 className="text-3xl font-black text-slate-900 mt-2">Squeeze Scanner</h1>
        <p className="text-amber-700 italic font-semibold mt-1">
          Where is market structure pressure building?
        </p>
        <p className="text-slate-500 text-sm mt-2 leading-relaxed">
          Filters the market for tickers showing short squeeze characteristics.
          Tracks options flow, gamma exposure, and short interest data.
          Every ticker is scored 0–100 based on these criteria.
        </p>

        <div className="flex flex-wrap gap-2 mt-4">
          {TAGS.map((t) => (
            <span
              key={t.key}
              className="px-3 py-1 bg-white border border-slate-200 rounded-md text-xs font-mono text-slate-600"
            >
              {t.label}
            </span>
          ))}
        </div>

        <div className="flex gap-4 mt-4 text-sm text-slate-500 flex-wrap">
          <span>{tickers.length} tickers scanned</span>
          <span className="text-red-600 font-semibold">{hotCount} HOT</span>
          <span className="text-amber-600 font-semibold">{warmCount} WARM</span>
          {updatedAt && (
            <span className="ml-auto text-xs text-slate-400">Updated {updatedAt}</span>
          )}
        </div>
      </div>

      {showAlerts && (
        <div className="w-full max-w-xl mb-4">
          <AlertPanel tickers={tickers} />
        </div>
      )}

      {/* Search + Filter */}
      <div className="w-full max-w-xl mb-3 flex flex-col gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search ticker..."
          className="w-full text-sm border border-slate-200 rounded-xl px-4 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
        />
        <div className="flex gap-1.5 flex-wrap">
          {GRADES.map((g) => (
            <button
              key={g}
              onClick={() => setFilter(g)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors border ${
                filter === g
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Ticker List */}
      <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
        <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 border-b border-slate-100">
          <span className="w-5" />
          <span className="w-14 text-xs text-slate-400 font-medium">Ticker</span>
          <span className="flex-1 text-xs text-slate-400 font-medium">Squeeze Score</span>
          <span className="w-16 text-xs text-slate-400 font-medium text-right">Price</span>
          <span className="w-14 text-xs text-slate-400 font-medium text-center">Grade</span>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-400 text-sm">Loading market data...</div>
        ) : visible.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-sm">No tickers match filter</div>
        ) : (
          visible.map((t, i) => (
            <TickerRow
              key={t.ticker}
              ticker={t}
              rank={i + 1}
              onClick={() => setSelected(t)}
            />
          ))
        )}
      </div>

      <p className="mt-4 text-xs text-slate-400">
        Updates every 30 min · Market hours · Click any row for score breakdown
      </p>

      {selected && (
        <BreakdownModal ticker={selected} onClose={() => setSelected(null)} />
      )}
    </main>
  );
}
