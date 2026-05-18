import { fetchSqueezeData, isMarketHours } from "@/lib/marketData";
import { scoreWeighted } from "@/lib/scorer";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const raw = await fetchSqueezeData();
    const scored = raw
      .map(scoreWeighted)
      .sort((a, b) => b.squeezeScore - a.squeezeScore);

    return Response.json({
      tickers: scored,
      marketOpen: isMarketHours(),
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}
