"use client";

import { useState } from "react";
import { ScoredTicker } from "@/lib/scorer";

interface Props {
  tickers: ScoredTicker[];
}

export default function AlertPanel({ tickers }: Props) {
  const [webhookUrl, setWebhookUrl] = useState("");
  const [threshold, setThreshold] = useState(70);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function sendAlert() {
    if (!webhookUrl.trim()) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ webhookUrl, threshold, tickers }),
      });
      const data = await res.json();
      if (data.sent) {
        setStatus("sent");
        setMessage(`Sent ${data.count} ticker(s) to Discord`);
      } else {
        setStatus("sent");
        setMessage(data.reason ?? "No tickers above threshold");
      }
    } catch {
      setStatus("error");
      setMessage("Failed to send alert");
    }
    setTimeout(() => setStatus("idle"), 4000);
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
      <h3 className="font-bold text-slate-800 flex items-center gap-2">
        <span>Discord Alerts</span>
        <span className="text-xs font-normal text-slate-400">Trigger when score crosses threshold</span>
      </h3>

      <div>
        <label className="text-xs text-slate-500 font-medium block mb-1">Webhook URL</label>
        <input
          type="text"
          value={webhookUrl}
          onChange={(e) => setWebhookUrl(e.target.value)}
          placeholder="https://discord.com/api/webhooks/..."
          className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
        />
      </div>

      <div>
        <label className="text-xs text-slate-500 font-medium block mb-1">
          Score Threshold: <b>{threshold}</b>
        </label>
        <input
          type="range"
          min={10}
          max={95}
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          className="w-full accent-amber-500"
        />
        <div className="flex justify-between text-xs text-slate-400 mt-1">
          <span>10 (all)</span><span>55 (warm+)</span><span>75 (hot only)</span>
        </div>
      </div>

      <button
        onClick={sendAlert}
        disabled={!webhookUrl.trim() || status === "sending"}
        className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-700 disabled:opacity-40 transition-colors"
      >
        {status === "sending" ? "Sending..." : "Send Alert Now"}
      </button>

      {message && (
        <p className={`text-xs text-center font-medium ${status === "error" ? "text-red-500" : "text-green-600"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
