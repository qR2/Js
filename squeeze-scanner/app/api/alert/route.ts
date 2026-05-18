import { NextRequest } from "next/server";

// POST { webhookUrl, threshold, tickers[] }
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { webhookUrl, threshold = 70, tickers } = body;

  if (!webhookUrl || !tickers?.length) {
    return Response.json({ error: "webhookUrl and tickers required" }, { status: 400 });
  }

  const hot = tickers.filter((t: { squeezeScore: number }) => t.squeezeScore >= threshold);
  if (!hot.length) {
    return Response.json({ sent: false, reason: "No tickers above threshold" });
  }

  const lines = hot.map(
    (t: { ticker: string; squeezeScore: number; grade: string; price: number; change: number }) =>
      `**${t.ticker}** — Score: ${t.squeezeScore}/100 [${t.grade}] | $${t.price} (${t.change > 0 ? "+" : ""}${t.change}%)`
  );

  const payload = {
    username: "Squeeze Scanner",
    avatar_url: "https://cdn-icons-png.flaticon.com/512/2282/2282188.png",
    embeds: [
      {
        title: "🔥 Squeeze Alert — High-Score Tickers",
        color: 0xe67e22,
        description: lines.join("\n"),
        footer: { text: `${hot.length} ticker(s) above threshold ${threshold} · ${new Date().toLocaleTimeString()}` },
      },
    ],
  };

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    return Response.json({ error: `Discord error ${res.status}` }, { status: 500 });
  }

  return Response.json({ sent: true, count: hot.length });
}
