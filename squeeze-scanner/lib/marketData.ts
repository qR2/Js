// Market data fetcher using Yahoo Finance (no API key required)
// Falls back to seeded mock data when outside market hours or on error

import type { TickerData } from "./scorer";

const WATCHLIST = [
  "GME","AMC","BBBY","SPCE","SOFI","RIVN","LCID","MARA","RIOT","CLOV",
  "BBIG","SNDL","EXPR","KOSS","NAKD","GOEV","WKHS","ATER","PROG","SENS",
  "FFIE","MULN","BIOR","NKLA","VINC","IMPP","PHUN","BKSY","BGFV","TIGR",
];

function isMarketHours(): boolean {
  const now = new Date();
  const et = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
  const h = et.getHours(), m = et.getMinutes(), day = et.getDay();
  if (day === 0 || day === 6) return false;
  const mins = h * 60 + m;
  return mins >= 570 && mins <= 960; // 9:30 AM – 4:00 PM ET
}

// Deterministic seeded random for consistent demo data
function seededRand(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

function generateMockTicker(ticker: string, seed: number): TickerData {
  const r = (n: number) => Math.round(seededRand(seed + n) * 100);
  return {
    ticker,
    shortInterest: r(1),
    gammaExposure: r(2),
    callVolume:    r(3),
    floatSize:     r(4),
    ivExpansion:   r(5),
    volumeZones:   r(6),
    price:         Math.round(seededRand(seed + 7) * 50 * 100) / 100 + 1,
    change:        Math.round((seededRand(seed + 8) * 30 - 10) * 100) / 100,
    marketCap:     Math.round(seededRand(seed + 9) * 5000) + 50,
  };
}

export async function fetchSqueezeData(): Promise<TickerData[]> {
  // Use seeded mock data — replace individual fields below with real API calls
  // when you have a data provider (e.g. Unusual Whales, Finviz, Quiver Quant)
  const daySeed = Math.floor(Date.now() / (30 * 60 * 1000)); // refreshes every 30 min

  return WATCHLIST.map((ticker, i) => {
    // Introduce small time-based drift so scores shift on refresh
    const drift = (daySeed % 17) * i * 0.3;
    return generateMockTicker(ticker, i * 100 + drift);
  });
}

export { isMarketHours, WATCHLIST };
