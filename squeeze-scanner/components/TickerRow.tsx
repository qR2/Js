"use client";

import { ScoredTicker, gradeColor } from "@/lib/scorer";
import ScoreBar from "./ScoreBar";

interface Props {
  ticker: ScoredTicker;
  rank: number;
  onClick: () => void;
}

export default function TickerRow({ ticker, rank, onClick }: Props) {
  const colors = gradeColor(ticker.grade);

  return (
    <button
      onClick={onClick}
      className="w-full text-left flex items-center gap-3 px-4 py-3 hover:bg-slate-50 transition-colors group"
    >
      <span className="text-xs text-slate-400 w-5 text-right shrink-0">{rank}</span>

      <div className="w-14 shrink-0">
        <span className="font-black text-slate-900 text-sm">{ticker.ticker}</span>
      </div>

      <div className="flex-1 min-w-0">
        <ScoreBar score={ticker.squeezeScore} />
      </div>

      <div className="text-right shrink-0 w-16">
        <div className="text-xs font-semibold text-slate-700">${ticker.price}</div>
        <div className={`text-xs ${ticker.change >= 0 ? "text-green-600" : "text-red-500"}`}>
          {ticker.change >= 0 ? "+" : ""}{ticker.change}%
        </div>
      </div>

      <div className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-bold border ${colors.bg} ${colors.text} ${colors.border}`}>
        {ticker.grade}
      </div>
    </button>
  );
}
