"use client";

import { ScoredTicker } from "@/lib/scorer";

const LABELS: Record<string, string> = {
  shortInterest: "Short Interest",
  gammaExposure: "Gamma Exposure",
  callVolume:    "Call Volume",
  floatSize:     "Float Size",
  ivExpansion:   "IV Expansion",
  volumeZones:   "Volume Zones",
};

const WEIGHTS: Record<string, number> = {
  shortInterest: 30,
  gammaExposure: 20,
  callVolume:    20,
  floatSize:     10,
  ivExpansion:   10,
  volumeZones:   10,
};

interface Props {
  ticker: ScoredTicker;
  onClose: () => void;
}

export default function BreakdownModal({ ticker, onClose }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-black text-slate-900">{ticker.ticker}</h2>
            <p className="text-slate-500 text-sm">
              ${ticker.price} &nbsp;
              <span className={ticker.change >= 0 ? "text-green-600" : "text-red-500"}>
                {ticker.change >= 0 ? "+" : ""}{ticker.change}%
              </span>
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-black text-slate-900">{ticker.squeezeScore}</div>
            <div className="text-xs text-slate-400">/ 100</div>
          </div>
        </div>

        <div className="space-y-3">
          {Object.entries(ticker.breakdown).map(([key, weighted]) => {
            const raw = Math.round(weighted / WEIGHTS[key] * 100);
            const w = WEIGHTS[key];
            return (
              <div key={key}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 font-medium">{LABELS[key]}</span>
                  <span className="text-slate-400">{raw}/100 × {w}% = <b className="text-slate-700">{Math.round(weighted)}</b>pts</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full"
                    style={{ width: `${raw}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-700 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}
