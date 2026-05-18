// Squeeze score engine: 0-100 composite score across 6 factors

export interface TickerData {
  ticker: string;
  shortInterest: number;      // % of float short (0-100)
  gammaExposure: number;      // normalized GEX score (0-100)
  callVolume: number;         // call/put ratio normalized (0-100)
  floatSize: number;          // inverse float size score (0-100, smaller float = higher score)
  ivExpansion: number;        // IV rank / IV percentile (0-100)
  volumeZones: number;        // volume at key zones score (0-100)
  price: number;
  change: number;             // % change today
  marketCap: number;          // in millions
}

export interface ScoredTicker extends TickerData {
  squeezeScore: number;
  grade: "HOT" | "WARM" | "WATCH" | "COLD";
  breakdown: Record<string, number>;
}

const WEIGHTS = {
  shortInterest: 0.30,
  gammaExposure: 0.20,
  callVolume:    0.20,
  floatSize:     0.10,
  ivExpansion:   0.10,
  volumeZones:   0.10,
};

export function scoreWeighted(data: TickerData): ScoredTicker {
  const breakdown: Record<string, number> = {
    shortInterest: data.shortInterest * WEIGHTS.shortInterest,
    gammaExposure: data.gammaExposure * WEIGHTS.gammaExposure,
    callVolume:    data.callVolume    * WEIGHTS.callVolume,
    floatSize:     data.floatSize     * WEIGHTS.floatSize,
    ivExpansion:   data.ivExpansion   * WEIGHTS.ivExpansion,
    volumeZones:   data.volumeZones   * WEIGHTS.volumeZones,
  };

  const squeezeScore = Math.min(100, Math.round(
    Object.values(breakdown).reduce((a, b) => a + b, 0)
  ));

  const grade: ScoredTicker["grade"] =
    squeezeScore >= 75 ? "HOT" :
    squeezeScore >= 55 ? "WARM" :
    squeezeScore >= 35 ? "WATCH" : "COLD";

  return { ...data, squeezeScore, grade, breakdown };
}

export function gradeColor(grade: ScoredTicker["grade"]) {
  return {
    HOT:   { bg: "bg-red-100",    text: "text-red-700",    border: "border-red-300"    },
    WARM:  { bg: "bg-amber-100",  text: "text-amber-700",  border: "border-amber-300"  },
    WATCH: { bg: "bg-yellow-50",  text: "text-yellow-700", border: "border-yellow-200" },
    COLD:  { bg: "bg-slate-100",  text: "text-slate-500",  border: "border-slate-200"  },
  }[grade];
}
